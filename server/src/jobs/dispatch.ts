// Розсилка черги сповіщень з урахуванням тихих годин, дайджесту, retry/backoff.
import { and, asc, eq, inArray, lte } from 'drizzle-orm'
import type { DB } from '../db/client.js'
import { notifications, personCredits, persons, tgUsers } from '../db/schema.js'
import { chatsForPerson } from '../core/subscriptions.js'
import { decide, buildDigest, type DigestItem } from '../core/schedule.js'
import { formatBirthday, formatCredit, formatDigestLine, posterUrl, esc, type Kind } from '../core/format.js'
import { localParts } from '../core/quiet.js'
import { tr } from '../bot/i18n.js'
import type { StoredCredit } from '../core/diff.js'
import { ChatGoneError, type Sender } from './sender.js'

const MAX_ATTEMPTS = 5
const PER_CHAT_PER_RUN = 20

type Notif = typeof notifications.$inferSelect

export interface DispatchOptions {
  digestHour: number
  now?: () => number
  log?: (m: string, e?: unknown) => void
  pause?: (ms: number) => Promise<void>
}

function loadCredit(db: DB, n: Notif): StoredCredit | null {
  const r = db.select().from(personCredits)
    .where(and(eq(personCredits.personId, n.personId), eq(personCredits.creditKey, n.creditKey))).get()
  if (!r) return null
  return {
    creditKey: r.creditKey, mediaType: r.mediaType === 'tv' ? 'tv' : 'movie', tmdbId: r.tmdbId, title: r.title,
    originalTitle: r.originalTitle, releaseDate: r.releaseDate, character: r.character, castOrder: r.castOrder,
    voteAverage: r.voteAverage, posterPath: r.posterPath, initial: r.initial, firstSeenAt: r.firstSeenAt,
    announcedAt: r.announcedAt, releasedAt: r.releasedAt,
  }
}

function mark(db: DB, ids: number[], set: Partial<Notif>) {
  if (ids.length) db.update(notifications).set(set).where(inArray(notifications.id, ids)).run()
}

export async function runDispatch(db: DB, sender: Sender, opts: DispatchOptions) {
  const now = (opts.now || Date.now)()
  const pause = opts.pause || ((ms: number) => new Promise((r) => setTimeout(r, ms)))
  const pending = db.select().from(notifications)
    .where(and(eq(notifications.status, 'pending'), lte(notifications.nextAttemptAt, now)))
    .orderBy(asc(notifications.createdAt)).limit(2000).all()

  const byChat = new Map<number, Notif[]>()
  for (const n of pending) {
    const l = byChat.get(n.chatId) || []
    l.push(n)
    byChat.set(n.chatId, l)
  }

  let sent = 0
  for (const [chatId, list] of byChat) {
    const user = db.select().from(tgUsers).where(eq(tgUsers.chatId, chatId)).get()
    if (!user || user.blocked) {
      mark(db, list.map((n) => n.id), { status: 'failed' })
      continue
    }

    // відписався, поки сповіщення чекало (тихі години / дайджест) — скасовуємо
    const subscribed = new Map<number, boolean>()
    const isSub = (pid: number) => {
      if (!subscribed.has(pid)) subscribed.set(pid, chatsForPerson(db, pid).includes(chatId))
      return subscribed.get(pid)!
    }
    const live = list.filter((n) => isSub(n.personId) && (n.kind !== 'birthday' || user.birthdays))
    mark(db, list.filter((n) => !live.includes(n)).map((n) => n.id), { status: 'cancelled' })
    if (!live.length) continue

    const decision = decide(now, {
      tz: user.tz, quietFrom: user.quietFrom, quietTo: user.quietTo, digest: user.digest, lastDigestAt: user.lastDigestAt,
    }, opts.digestHour)
    if (decision === 'wait') continue

    const personName = (pid: number) => db.select({ name: persons.name }).from(persons).where(eq(persons.id, pid)).get()?.name || `#${pid}`

    try {
      if (decision === 'send_digest') {
        const items: DigestItem[] = []
        for (const n of live) {
          if (n.kind === 'birthday') {
            items.push({ personId: n.personId, personName: esc(personName(n.personId)), line: '🎂 ' + tr(user.lang, 'kind_birthday') })
            continue
          }
          const c = loadCredit(db, n)
          if (c) items.push({ personId: n.personId, personName: esc(personName(n.personId)), line: formatDigestLine(n.kind as Kind, c, user.lang) })
        }
        const parts = buildDigest(tr(user.lang, 'digest_title', { n: items.length }), items)
        for (const p of parts) {
          await sender.text(chatId, p)
          await pause(60)
        }
        mark(db, live.map((n) => n.id), { status: 'sent', sentAt: now })
        db.update(tgUsers).set({ lastDigestAt: now }).where(eq(tgUsers.chatId, chatId)).run()
        sent += parts.length
        continue
      }

      for (const n of live.slice(0, PER_CHAT_PER_RUN)) {
        try {
          if (n.kind === 'birthday') {
            const p = db.select().from(persons).where(eq(persons.id, n.personId)).get()
            const html = formatBirthday(p?.name || '', p?.birthday || null, localParts(now, user.tz).year, user.lang, n.personId)
            if (p?.profilePath) await sender.photo(chatId, posterUrl(p.profilePath), html)
            else await sender.text(chatId, html)
          } else {
            const c = loadCredit(db, n)
            if (!c) {
              mark(db, [n.id], { status: 'cancelled' })
              continue
            }
            const html = formatCredit(n.kind as Kind, personName(n.personId), c, user.lang)
            if (c.posterPath) await sender.photo(chatId, posterUrl(c.posterPath), html)
            else await sender.text(chatId, html)
          }
          mark(db, [n.id], { status: 'sent', sentAt: now })
          sent++
          await pause(60) // ~1 повідомлення/с на чат з запасом; глобальний ліміт TG — 30/с
        } catch (e) {
          if (e instanceof ChatGoneError) throw e
          const attempts = n.attempts + 1
          opts.log?.(`send notification ${n.id} failed (attempt ${attempts})`, e)
          mark(db, [n.id], attempts >= MAX_ATTEMPTS
            ? { status: 'failed', attempts }
            : { attempts, nextAttemptAt: now + 60_000 * 2 ** attempts })
        }
      }
    } catch (e) {
      if (e instanceof ChatGoneError) {
        // користувач заблокував бота
        db.update(tgUsers).set({ blocked: true }).where(eq(tgUsers.chatId, chatId)).run()
        mark(db, live.map((n) => n.id), { status: 'failed' })
      } else {
        opts.log?.(`digest for chat ${chatId} failed`, e)
      }
    }
  }
  return { sent }
}
