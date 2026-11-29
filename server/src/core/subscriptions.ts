// Підписки: злиття last-write-wins, список для бота, відписка з бота.
import { and, eq, inArray, isNotNull } from 'drizzle-orm'
import type { DB } from '../db/client.js'
import { devices, persons, subscriptions } from '../db/schema.js'

export interface SubDTO {
  id: number
  name: string
  profile_path: string
  favorite: boolean
  rating: number
  added: number
  updated: number
  deleted: boolean
}

type Row = typeof subscriptions.$inferSelect

export function toDTO(r: Row): SubDTO {
  return {
    id: r.personId,
    name: r.name,
    profile_path: r.profilePath,
    favorite: r.favorite,
    rating: r.rating,
    added: r.addedAt,
    updated: r.updatedAt,
    deleted: r.deleted,
  }
}

export function listForDevice(db: DB, deviceId: string): SubDTO[] {
  return db.select().from(subscriptions).where(eq(subscriptions.deviceId, deviceId)).all().map(toDTO)
}

function ensurePerson(db: DB, id: number, name: string, profilePath: string) {
  db.insert(persons)
    .values({ id, name, profilePath })
    .onConflictDoUpdate({ target: persons.id, set: { name, profilePath } })
    .run()
}

// Чиста функція злиття: чи повинен вхідний запис перезаписати збережений
export function shouldApply(existing: { updatedAt: number } | undefined, incoming: { updated: number }): boolean {
  return !existing || incoming.updated > existing.updatedAt
}

export interface MergeResult {
  items: SubDTO[]
  added: { id: number; name: string }[] // стали активними
  removed: { id: number; name: string }[] // були активні — тепер видалені
}

export function mergeForDevice(db: DB, deviceId: string, items: SubDTO[], now = Date.now()): SubDTO[] {
  return mergeWithChanges(db, deviceId, items, now).items
}

/** Злиття + які підписки реально з'явилися / зникли (для підтверджень у боті) */
export function mergeWithChanges(db: DB, deviceId: string, items: SubDTO[], now = Date.now()): MergeResult {
  const activeBefore = new Set(
    db.select({ id: subscriptions.personId }).from(subscriptions)
      .where(and(eq(subscriptions.deviceId, deviceId), eq(subscriptions.deleted, false))).all().map((r) => r.id),
  )
  mergeRows(db, deviceId, items, now)
  const after = listForDevice(db, deviceId)
  const added = after.filter((s) => !s.deleted && !activeBefore.has(s.id)).map((s) => ({ id: s.id, name: s.name }))
  const removed = after.filter((s) => s.deleted && activeBefore.has(s.id)).map((s) => ({ id: s.id, name: s.name }))
  return { items: after, added, removed }
}

function mergeRows(db: DB, deviceId: string, items: SubDTO[], now: number) {
  db.transaction((tx) => {
    const current = new Map(
      tx.select().from(subscriptions).where(eq(subscriptions.deviceId, deviceId)).all().map((r) => [r.personId, r]),
    )
    for (const it of items) {
      // не довіряємо годинникам у майбутньому (ТВ з неправильним часом)
      const updated = Math.min(it.updated || 0, now + 60_000)
      if (!shouldApply(current.get(it.id), { updated })) continue
      const values = {
        deviceId,
        personId: it.id,
        name: (it.name || '').slice(0, 200),
        profilePath: (it.profile_path || '').slice(0, 200),
        favorite: !!it.favorite && !it.deleted,
        rating: Math.max(0, Math.min(10, Math.round(it.rating || 0))),
        addedAt: it.added || now,
        updatedAt: updated,
        deleted: !!it.deleted,
      }
      tx.insert(subscriptions).values(values)
        .onConflictDoUpdate({ target: [subscriptions.deviceId, subscriptions.personId], set: values }).run()
      if (!it.deleted) ensurePerson(tx as unknown as DB, it.id, values.name, values.profilePath)
    }
    // лише один улюблений
    const favs = tx.select().from(subscriptions)
      .where(and(eq(subscriptions.deviceId, deviceId), eq(subscriptions.favorite, true))).all()
      .sort((a, b) => b.updatedAt - a.updatedAt)
    for (const f of favs.slice(1)) {
      tx.update(subscriptions).set({ favorite: false })
        .where(and(eq(subscriptions.deviceId, deviceId), eq(subscriptions.personId, f.personId))).run()
    }
  })
}

export function deleteForDevice(db: DB, deviceId: string, personId: number, now = Date.now()) {
  db.update(subscriptions).set({ deleted: true, favorite: false, updatedAt: now })
    .where(and(eq(subscriptions.deviceId, deviceId), eq(subscriptions.personId, personId))).run()
}

// Активні підписки всіх пристроїв чату (для /list), без дублів
export function listForChat(db: DB, chatId: number): SubDTO[] {
  const devs = db.select({ id: devices.id }).from(devices).where(eq(devices.chatId, chatId)).all().map((d) => d.id)
  if (!devs.length) return []
  const rows = db.select().from(subscriptions)
    .where(and(inArray(subscriptions.deviceId, devs), eq(subscriptions.deleted, false))).all()
  const byId = new Map<number, SubDTO>()
  for (const r of rows) {
    const prev = byId.get(r.personId)
    if (!prev || r.updatedAt > prev.updated) byId.set(r.personId, toDTO(r))
  }
  return [...byId.values()].sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name))
}

export function unsubscribeChat(db: DB, chatId: number, personId: number, now = Date.now()) {
  const devs = db.select({ id: devices.id }).from(devices).where(eq(devices.chatId, chatId)).all()
  for (const d of devs) deleteForDevice(db, d.id, personId, now)
}

// Чати, які мають отримувати сповіщення про актора
export function chatsForPerson(db: DB, personId: number): number[] {
  const rows = db.select({ chatId: devices.chatId }).from(subscriptions)
    .innerJoin(devices, eq(devices.id, subscriptions.deviceId))
    .where(and(eq(subscriptions.personId, personId), eq(subscriptions.deleted, false), isNotNull(devices.chatId)))
    .all()
  return [...new Set(rows.map((r) => r.chatId as number))]
}

// Усі актори, на яких є хоча б одна активна підписка
export function watchedPersonIds(db: DB): number[] {
  const rows = db.selectDistinct({ id: subscriptions.personId }).from(subscriptions)
    .where(eq(subscriptions.deleted, false)).all()
  return rows.map((r) => r.id)
}
