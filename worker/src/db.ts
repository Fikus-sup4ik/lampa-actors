// Робота з D1: пристрої, коди прив'язки, підписки, ліміти
import { randomCode, randomToken, safeEqual, sha256 } from './crypto'

export const CODE_TTL_MS = 10 * 60 * 1000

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

interface SubRow {
  person_id: number; name: string; profile_path: string; favorite: number; rating: number
  added_at: number; updated_at: number; deleted: number
}

const toDTO = (r: SubRow): SubDTO => ({
  id: r.person_id, name: r.name, profile_path: r.profile_path, favorite: !!r.favorite, rating: r.rating,
  added: r.added_at, updated: r.updated_at, deleted: !!r.deleted,
})

// ---------- ліміт запитів ----------

export async function rateLimit(db: D1Database, key: string, limit: number, windowMs: number, now = Date.now()): Promise<boolean> {
  const row = await db.prepare('SELECT count, reset_at FROM rate WHERE key = ?').bind(key).first<{ count: number; reset_at: number }>()
  if (!row || now >= row.reset_at) {
    await db.prepare('INSERT OR REPLACE INTO rate (key, count, reset_at) VALUES (?, 1, ?)').bind(key, now + windowMs).run()
    return true
  }
  if (row.count >= limit) return false
  await db.prepare('UPDATE rate SET count = count + 1 WHERE key = ?').bind(key).run()
  return true
}

// ---------- прив'язка ----------

export async function touchDevice(db: D1Database, deviceId: string, now = Date.now()) {
  await db.prepare(`INSERT INTO devices (id, created_at, last_seen_at) VALUES (?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET last_seen_at = excluded.last_seen_at`).bind(deviceId, now, now).run()
}

export async function createLinkCode(db: D1Database, deviceId: string, now = Date.now()) {
  await touchDevice(db, deviceId, now)
  await db.prepare('DELETE FROM link_codes WHERE expires_at < ?').bind(now - CODE_TTL_MS).run()
  const code = randomCode(12)
  const pollSecret = randomToken()
  const expiresAt = now + CODE_TTL_MS
  await db.prepare('INSERT INTO link_codes (code, device_id, poll_secret_hash, expires_at) VALUES (?, ?, ?, ?)')
    .bind(code, deviceId, await sha256(pollSecret), expiresAt).run()
  return { code, pollSecret, expiresAt }
}

export type LinkStatus = 'pending' | 'expired' | 'invalid' | 'linked'

export async function pollLinkStatus(db: D1Database, code: string, secret: string, now = Date.now()): Promise<{ status: LinkStatus; token?: string }> {
  const row = await db.prepare('SELECT * FROM link_codes WHERE code = ?').bind(code)
    .first<{ device_id: string; poll_secret_hash: string; expires_at: number; chat_id: number | null; used_at: number | null; token_issued_at: number | null }>()
  if (!row || !safeEqual(row.poll_secret_hash, await sha256(secret))) return { status: 'invalid' }
  if (!row.used_at || !row.chat_id) return { status: now > row.expires_at ? 'expired' : 'pending' }
  if (row.token_issued_at) return { status: 'linked' }
  const token = randomToken()
  await db.batch([
    db.prepare('UPDATE devices SET token_hash = ?, chat_id = ?, last_seen_at = ? WHERE id = ?').bind(await sha256(token), row.chat_id, now, row.device_id),
    db.prepare('UPDATE link_codes SET token_issued_at = ? WHERE code = ?').bind(now, code),
  ])
  return { status: 'linked', token }
}

export async function consumeLinkCode(db: D1Database, code: string, chatId: number, lang: string, now = Date.now())
  : Promise<{ ok: true; deviceId: string } | { ok: false; reason: 'not_found' | 'expired' | 'used' }> {
  const row = await db.prepare('SELECT device_id, expires_at, used_at, chat_id FROM link_codes WHERE code = ?').bind(code)
    .first<{ device_id: string; expires_at: number; used_at: number | null; chat_id: number | null }>()
  if (!row) return { ok: false, reason: 'not_found' }
  if (row.used_at) return row.chat_id === chatId ? { ok: true, deviceId: row.device_id } : { ok: false, reason: 'used' }
  if (now > row.expires_at) return { ok: false, reason: 'expired' }
  await db.batch([
    db.prepare('UPDATE link_codes SET used_at = ?, chat_id = ? WHERE code = ?').bind(now, chatId, code),
    db.prepare('UPDATE devices SET chat_id = ? WHERE id = ?').bind(chatId, row.device_id),
    db.prepare(`INSERT INTO users (chat_id, lang, created_at) VALUES (?, ?, ?)
      ON CONFLICT(chat_id) DO UPDATE SET blocked = 0`).bind(chatId, lang, now),
  ])
  return { ok: true, deviceId: row.device_id }
}

export async function authenticate(db: D1Database, deviceId: string, token: string) {
  if (!deviceId || !token) return null
  const dev = await db.prepare('SELECT id, token_hash, chat_id FROM devices WHERE id = ?').bind(deviceId)
    .first<{ id: string; token_hash: string | null; chat_id: number | null }>()
  if (!dev || !dev.token_hash || !safeEqual(dev.token_hash, await sha256(token))) return null
  return dev
}

export async function unlinkDevice(db: D1Database, deviceId: string) {
  await db.prepare('UPDATE devices SET token_hash = NULL, chat_id = NULL WHERE id = ?').bind(deviceId).run()
}

// ---------- підписки ----------

export async function listForDevice(db: D1Database, deviceId: string): Promise<SubDTO[]> {
  const { results } = await db.prepare('SELECT * FROM subscriptions WHERE device_id = ?').bind(deviceId).all<SubRow>()
  return results.map(toDTO)
}

/** LWW-злиття; повертає список і реальні додавання/видалення (для підтверджень у боті) */
export async function mergeForDevice(db: D1Database, deviceId: string, items: SubDTO[], now = Date.now()) {
  const before = await listForDevice(db, deviceId)
  const current = new Map(before.map((s) => [s.id, s]))
  const activeBefore = new Set(before.filter((s) => !s.deleted).map((s) => s.id))
  const stmts: D1PreparedStatement[] = []
  for (const it of items) {
    const updated = Math.min(it.updated || 0, now + 60_000)
    const old = current.get(it.id)
    if (old && !(updated > old.updated)) continue
    stmts.push(db.prepare(`INSERT INTO subscriptions (device_id, person_id, name, profile_path, favorite, rating, added_at, updated_at, deleted)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(device_id, person_id) DO UPDATE SET name = excluded.name, profile_path = excluded.profile_path,
        favorite = excluded.favorite, rating = excluded.rating, added_at = excluded.added_at,
        updated_at = excluded.updated_at, deleted = excluded.deleted`)
      .bind(deviceId, it.id, (it.name || '').slice(0, 200), (it.profile_path || '').slice(0, 200),
        it.favorite && !it.deleted ? 1 : 0, Math.max(0, Math.min(10, Math.round(it.rating || 0))),
        it.added || now, updated, it.deleted ? 1 : 0))
  }
  // по 50 запитів у пачці
  for (let i = 0; i < stmts.length; i += 50) await db.batch(stmts.slice(i, i + 50))
  const after = await listForDevice(db, deviceId)
  return {
    items: after,
    added: after.filter((s) => !s.deleted && !activeBefore.has(s.id)).map((s) => ({ id: s.id, name: s.name })),
    removed: after.filter((s) => s.deleted && activeBefore.has(s.id)).map((s) => ({ id: s.id, name: s.name })),
  }
}

export async function deleteForDevice(db: D1Database, deviceId: string, personId: number, now = Date.now()) {
  const row = await db.prepare('SELECT name, deleted FROM subscriptions WHERE device_id = ? AND person_id = ?').bind(deviceId, personId)
    .first<{ name: string; deleted: number }>()
  await db.prepare('UPDATE subscriptions SET deleted = 1, favorite = 0, updated_at = ? WHERE device_id = ? AND person_id = ?')
    .bind(now, deviceId, personId).run()
  return row && !row.deleted ? { id: personId, name: row.name } : null
}

/** Активні підписки чату (усі його пристрої), без дублів */
export async function listForChat(db: D1Database, chatId: number): Promise<SubDTO[]> {
  const { results } = await db.prepare(`SELECT s.* FROM subscriptions s JOIN devices d ON d.id = s.device_id
    WHERE d.chat_id = ? AND s.deleted = 0 ORDER BY s.updated_at DESC`).bind(chatId).all<SubRow>()
  const byId = new Map<number, SubDTO>()
  for (const r of results) if (!byId.has(r.person_id)) byId.set(r.person_id, toDTO(r))
  return [...byId.values()].sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name))
}

export async function unsubscribeChat(db: D1Database, chatId: number, personId: number, now = Date.now()) {
  await db.prepare(`UPDATE subscriptions SET deleted = 1, favorite = 0, updated_at = ?
    WHERE person_id = ? AND device_id IN (SELECT id FROM devices WHERE chat_id = ?)`).bind(now, personId, chatId).run()
}

/** Для GitHub Actions: усі активні користувачі з їхніми акторами */
export async function exportUsers(db: D1Database) {
  const { results } = await db.prepare(`SELECT u.chat_id, u.lang, s.person_id, s.name FROM users u
    JOIN devices d ON d.chat_id = u.chat_id
    JOIN subscriptions s ON s.device_id = d.id AND s.deleted = 0
    WHERE u.blocked = 0`).all<{ chat_id: number; lang: string; person_id: number; name: string }>()
  const users = new Map<number, { chat_id: number; lang: string; actors: { id: number; name: string }[] }>()
  for (const r of results) {
    const u = users.get(r.chat_id) || { chat_id: r.chat_id, lang: r.lang, actors: [] }
    if (!u.actors.some((a) => a.id === r.person_id)) u.actors.push({ id: r.person_id, name: r.name })
    users.set(r.chat_id, u)
  }
  return [...users.values()]
}

export async function setBlocked(db: D1Database, chatId: number, blocked: boolean) {
  await db.prepare('UPDATE users SET blocked = ? WHERE chat_id = ?').bind(blocked ? 1 : 0, chatId).run()
}
