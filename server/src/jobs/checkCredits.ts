// Перевірка фільмографій підписаних акторів і постановка сповіщень у чергу.
import { and, asc, eq, inArray, isNull, lt, notInArray, or, sql } from 'drizzle-orm'
import type { DB } from '../db/client.js'
import { notifications, personCredits, persons } from '../db/schema.js'
import { chatsForPerson, watchedPersonIds } from '../core/subscriptions.js'
import { diffCredits, normalizeCredits, type StoredCredit, type TmdbCastCredit } from '../core/diff.js'
import { Tmdb, TmdbNotFound } from '../tmdb/client.js'

const DETAILS_TTL = 30 * 86_400_000

interface PersonDetails {
  id: number
  name: string
  profile_path: string | null
  birthday: string | null
  deathday: string | null
}

export interface CheckOptions {
  maxAgeDays: number
  creditsTtlMs: number
  now?: () => number
}

type CreditRow = typeof personCredits.$inferSelect

function rowToStored(r: CreditRow): StoredCredit {
  return {
    creditKey: r.creditKey,
    mediaType: r.mediaType === 'tv' ? 'tv' : 'movie',
    tmdbId: r.tmdbId,
    title: r.title,
    originalTitle: r.originalTitle,
    releaseDate: r.releaseDate,
    character: r.character,
    castOrder: r.castOrder,
    voteAverage: r.voteAverage,
    posterPath: r.posterPath,
    initial: r.initial,
    firstSeenAt: r.firstSeenAt,
    announcedAt: r.announcedAt,
    releasedAt: r.releasedAt,
  }
}

export async function refreshDetails(db: DB, tmdb: Tmdb, personId: number, now: number) {
  const d = await tmdb.get<PersonDetails>(`person/${personId}`, {}, DETAILS_TTL)
  db.insert(persons).values({
    id: personId, name: d.name || '', profilePath: d.profile_path || '', birthday: d.birthday, deathday: d.deathday, detailsCheckedAt: now,
  }).onConflictDoUpdate({
    target: persons.id,
    set: { name: d.name || sql`${persons.name}`, profilePath: d.profile_path || '', birthday: d.birthday, deathday: d.deathday, detailsCheckedAt: now },
  }).run()
}

/** Перевірити одного актора. Повертає кількість поставлених у чергу сповіщень. */
export async function checkPerson(db: DB, tmdb: Tmdb, personId: number, opts: CheckOptions): Promise<number> {
  const now = (opts.now || Date.now)()
  const today = new Date(now).toISOString().slice(0, 10)

  let person = db.select().from(persons).where(eq(persons.id, personId)).get()
  if (!person || !person.detailsCheckedAt || now - person.detailsCheckedAt > DETAILS_TTL) {
    await refreshDetails(db, tmdb, personId, now)
    person = db.select().from(persons).where(eq(persons.id, personId)).get()!
  }

  const json = await tmdb.get<{ cast?: TmdbCastCredit[] }>(`person/${personId}/combined_credits`, {}, opts.creditsTtlMs)
  const next = normalizeCredits(json.cast || [])

  const prevRows = person.snapshotReady
    ? db.select().from(personCredits).where(eq(personCredits.personId, personId)).all()
    : null
  const prev = prevRows ? new Map(prevRows.map((r) => [r.creditKey, rowToStored(r)])) : null

  const { upserts, events } = diffCredits(prev, next, { today, now, maxAgeDays: opts.maxAgeDays })
  const chats = events.length ? chatsForPerson(db, personId) : []
  let queued = 0

  db.transaction((tx) => {
    for (const u of upserts) {
      const values = { personId, ...u }
      tx.insert(personCredits).values(values)
        .onConflictDoUpdate({ target: [personCredits.personId, personCredits.creditKey], set: values }).run()
    }
    for (const ev of events) {
      for (const chatId of chats) {
        const r = tx.insert(notifications).values({
          chatId, kind: ev.kind, personId, creditKey: ev.credit.creditKey, createdAt: now, nextAttemptAt: now,
        }).onConflictDoNothing().run()
        queued += r.changes
      }
    }
    tx.update(persons).set({ snapshotReady: true, lastCheckedAt: now }).where(eq(persons.id, personId)).run()
  })
  return queued
}

export interface RunResult { checked: number; queued: number; errors: number }

/**
 * Перевірити акторів. onlyNew=true — лише тих, у кого ще немає першого знімка
 * (запускається часто, щоб знімок з'являвся одразу після підписки).
 */
export async function runCheck(
  db: DB, tmdb: Tmdb, opts: CheckOptions & { onlyNew?: boolean; staleBeforeMs?: number; log?: (m: string, e?: unknown) => void },
): Promise<RunResult> {
  const ids = watchedPersonIds(db)
  // актор без жодної підписки: при новій підписці знімок треба зробити заново (мовчки),
  // інакше накопичені за час відсутності роботи прийдуть пачкою
  db.update(persons).set({ snapshotReady: false })
    .where(and(eq(persons.snapshotReady, true), ids.length ? notInArray(persons.id, ids) : sql`1 = 1`)).run()
  if (!ids.length) return { checked: 0, queued: 0, errors: 0 }
  // гарантуємо рядки persons для всіх підписаних
  for (const id of ids) db.insert(persons).values({ id }).onConflictDoNothing().run()

  const now = (opts.now || Date.now)()
  const cond = opts.onlyNew
    ? and(inArray(persons.id, ids), eq(persons.snapshotReady, false))
    : and(inArray(persons.id, ids), or(isNull(persons.lastCheckedAt), lt(persons.lastCheckedAt, now - (opts.staleBeforeMs ?? 0))))
  const list = db.select({ id: persons.id }).from(persons).where(cond).orderBy(asc(persons.lastCheckedAt)).all()

  const res: RunResult = { checked: 0, queued: 0, errors: 0 }
  for (const { id } of list) {
    try {
      res.queued += await checkPerson(db, tmdb, id, opts)
      res.checked++
    } catch (e) {
      res.errors++
      if (e instanceof TmdbNotFound) {
        // актора видалено з TMDB — більше не перевіряємо часто
        db.update(persons).set({ lastCheckedAt: now, snapshotReady: true }).where(eq(persons.id, id)).run()
      }
      opts.log?.(`check person ${id} failed`, e)
    }
  }
  return res
}
