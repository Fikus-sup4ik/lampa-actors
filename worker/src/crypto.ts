// Криптографічні допоміжні функції (Web Crypto, доступний у Workers)

const enc = new TextEncoder()

export function randomToken(bytes = 32): string {
  const b = crypto.getRandomValues(new Uint8Array(bytes))
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

// Код прив'язки без схожих символів (0/O/o, 1/l/I) — його іноді вводять вручну
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz'
export function randomCode(len = 12): string {
  const n = ALPHABET.length
  const limit = 256 - (256 % n)
  let out = ''
  while (out.length < len) {
    for (const b of crypto.getRandomValues(new Uint8Array(len * 2))) {
      if (b < limit && out.length < len) out += ALPHABET[b % n]
    }
  }
  return out
}

function hex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('')
}

export async function sha256(value: string): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', enc.encode(value)))
}

async function hmac(key: ArrayBuffer | Uint8Array, data: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return crypto.subtle.sign('HMAC', k, enc.encode(data))
}

// Порівняння без витоку часу
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let r = 0
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return r === 0
}

/**
 * Перевірка підпису Telegram Mini App (initData).
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 * Повертає id користувача або null.
 */
export async function verifyInitData(initData: string, botToken: string, maxAgeSec = 86400, now = Date.now()): Promise<number | null> {
  if (!initData) return null
  const params = new URLSearchParams(initData)
  const hash = params.get('hash') || ''
  params.delete('hash')
  const check = [...params.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n')
  const secret = await hmac(enc.encode('WebAppData'), botToken)
  const calc = hex(await hmac(new Uint8Array(secret), check))
  if (!safeEqual(calc, hash)) return null
  const authDate = Number(params.get('auth_date') || 0)
  if (!authDate || now / 1000 - authDate > maxAgeSec) return null
  try {
    const user = JSON.parse(params.get('user') || '{}') as { id?: number }
    return user.id || null
  } catch {
    return null
  }
}
