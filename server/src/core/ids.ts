import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'

const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

// Telegram /start payload: до 64 символів [A-Za-z0-9_-]
export function randomCode(len = 12): string {
  const bytes = randomBytes(len * 2)
  let out = ''
  for (let i = 0; i < bytes.length && out.length < len; i++) {
    const b = bytes[i]
    if (b < 248) out += B62[b % 62] // без зміщення розподілу
  }
  return out.length === len ? out : randomCode(len)
}

export function randomToken(): string {
  return randomBytes(32).toString('base64url')
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

export function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  return timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'))
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export function isUuid(v: unknown): v is string {
  return typeof v === 'string' && UUID_RE.test(v)
}
