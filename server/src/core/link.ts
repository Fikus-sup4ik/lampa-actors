// Прив'язка пристрою Lampa до Telegram-чату через одноразовий код.
import { and, eq, lt } from 'drizzle-orm'
import type { DB } from '../db/client.js'
import { devices, linkCodes, tgUsers } from '../db/schema.js'
import { randomCode, randomToken, sha256, safeEqualHex } from './ids.js'

export const CODE_TTL_MS = 10 * 60 * 1000

export function touchDevice(db: DB, deviceId: string, lang?: string, now = Date.now()) {
  const existing = db.select().from(devices).where(eq(devices.id, deviceId)).get()
  if (!existing) {
    db.insert(devices).values({ id: deviceId, tmdbLang: lang || 'uk', createdAt: now, lastSeenAt: now }).run()
  } else {
    db.update(devices).set({ lastSeenAt: now, ...(lang ? { tmdbLang: lang } : {}) }).where(eq(devices.id, deviceId)).run()
  }
}

export function createLinkCode(db: DB, deviceId: string, lang?: string, now = Date.now()) {
  touchDevice(db, deviceId, lang, now)
  // прибираємо прострочені коди
  db.delete(linkCodes).where(lt(linkCodes.expiresAt, now - CODE_TTL_MS)).run()
  const code = randomCode(12)
  const pollSecret = randomToken()
  const expiresAt = now + CODE_TTL_MS
  db.insert(linkCodes).values({ code, deviceId, pollSecretHash: sha256(pollSecret), expiresAt }).run()
  return { code, pollSecret, expiresAt }
}

export type LinkStatus =
  | { status: 'pending' }
  | { status: 'expired' }
  | { status: 'invalid' }
  | { status: 'linked'; token?: string; chatId: number }

// Опитування з пристрою. Токен видається рівно один раз.
export function pollLinkStatus(db: DB, code: string, secret: string, now = Date.now()): LinkStatus {
  const row = db.select().from(linkCodes).where(eq(linkCodes.code, code)).get()
  if (!row || !safeEqualHex(row.pollSecretHash, sha256(secret))) return { status: 'invalid' }
  if (!row.usedAt || !row.chatId) return now > row.expiresAt ? { status: 'expired' } : { status: 'pending' }
  if (row.tokenIssuedAt) return { status: 'linked', chatId: row.chatId }

  const token = randomToken()
  db.transaction((tx) => {
    tx.update(devices).set({ tokenHash: sha256(token), chatId: row.chatId, lastSeenAt: now }).where(eq(devices.id, row.deviceId)).run()
    tx.update(linkCodes).set({ tokenIssuedAt: now }).where(eq(linkCodes.code, code)).run()
  })
  return { status: 'linked', token, chatId: row.chatId }
}

// Викликається ботом на /start <code>
export function consumeLinkCode(
  db: DB,
  code: string,
  chatId: number,
  defaults: { tz: string; lang: string },
  now = Date.now(),
): { ok: true; deviceId: string } | { ok: false; reason: 'not_found' | 'expired' | 'used' } {
  const row = db.select().from(linkCodes).where(eq(linkCodes.code, code)).get()
  if (!row) return { ok: false, reason: 'not_found' }
  if (row.usedAt) return row.chatId === chatId ? { ok: true, deviceId: row.deviceId } : { ok: false, reason: 'used' }
  if (now > row.expiresAt) return { ok: false, reason: 'expired' }

  db.transaction((tx) => {
    tx.update(linkCodes).set({ usedAt: now, chatId }).where(and(eq(linkCodes.code, code))).run()
    tx.update(devices).set({ chatId }).where(eq(devices.id, row.deviceId)).run()
    const user = tx.select().from(tgUsers).where(eq(tgUsers.chatId, chatId)).get()
    if (!user) {
      tx.insert(tgUsers).values({ chatId, lang: defaults.lang, tz: defaults.tz, createdAt: now }).run()
    } else if (user.blocked) {
      tx.update(tgUsers).set({ blocked: false }).where(eq(tgUsers.chatId, chatId)).run()
    }
  })
  return { ok: true, deviceId: row.deviceId }
}

export function authenticate(db: DB, deviceId: string, token: string) {
  const dev = db.select().from(devices).where(eq(devices.id, deviceId)).get()
  if (!dev || !dev.tokenHash || !safeEqualHex(dev.tokenHash, sha256(token))) return null
  return dev
}

export function unlinkDevice(db: DB, deviceId: string) {
  db.update(devices).set({ tokenHash: null, chatId: null }).where(eq(devices.id, deviceId)).run()
}
