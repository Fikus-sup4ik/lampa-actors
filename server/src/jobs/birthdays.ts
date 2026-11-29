// Дні народження акторів: ставимо сповіщення в чергу (раз на рік на актора і чат).
import { and, eq, inArray, isNotNull } from 'drizzle-orm'
import type { DB } from '../db/client.js'
import { devices, notifications, persons, subscriptions, tgUsers } from '../db/schema.js'
import { localParts } from '../core/quiet.js'

export function runBirthdays(db: DB, now = Date.now()) {
  const users = db.select().from(tgUsers).where(and(eq(tgUsers.birthdays, true), eq(tgUsers.blocked, false))).all()
  let queued = 0
  for (const u of users) {
    const local = localParts(now, u.tz)
    const devs = db.select({ id: devices.id }).from(devices).where(eq(devices.chatId, u.chatId)).all().map((d) => d.id)
    if (!devs.length) continue
    const rows = db.selectDistinct({ id: persons.id, birthday: persons.birthday, deathday: persons.deathday })
      .from(subscriptions)
      .innerJoin(persons, eq(persons.id, subscriptions.personId))
      .where(and(inArray(subscriptions.deviceId, devs), eq(subscriptions.deleted, false), isNotNull(persons.birthday)))
      .all()
    for (const p of rows) {
      if (p.deathday || !p.birthday || p.birthday.slice(5) !== local.md) continue
      const r = db.insert(notifications).values({
        chatId: u.chatId, kind: 'birthday', personId: p.id, creditKey: `bday:${local.year}`, createdAt: now, nextAttemptAt: now,
      }).onConflictDoNothing().run()
      queued += r.changes
    }
  }
  return queued
}
