// HTTP JSON-клієнт для зовнішніх API (TMDB, Trakt):
// token-bucket rate limit, retry з експоненційним backoff (Retry-After), кеш у SQLite.
import { eq, lt } from 'drizzle-orm'
import type { DB } from '../db/client.js'
import { tmdbCache } from '../db/schema.js'

export class ApiNotFound extends Error {}
/** @deprecated збережено для сумісності */
export const TmdbNotFound = ApiNotFound

export class TokenBucket {
  private tokens: number
  private last: number
  constructor(private capacity: number, private refillPerMs: number, private now = () => Date.now()) {
    this.tokens = capacity
    this.last = this.now()
  }
  // скільки мс чекати до наступного токена (0 — можна одразу; токен списано)
  take(): number {
    const t = this.now()
    this.tokens = Math.min(this.capacity, this.tokens + (t - this.last) * this.refillPerMs)
    this.last = t
    if (this.tokens >= 1) {
      this.tokens -= 1
      return 0
    }
    return Math.ceil((1 - this.tokens) / this.refillPerMs)
  }
}

export interface JsonApiOptions {
  name: string // префікс ключа кешу та повідомлень про помилки
  baseUrl: string
  ratePer10s: number
  headers?: () => Record<string, string>
  defaultParams?: () => Record<string, string>
  fetchImpl?: typeof fetch
  sleep?: (ms: number) => Promise<void>
  maxAttempts?: number
}

export class JsonApi {
  private bucket: TokenBucket
  private fetch: typeof fetch
  private sleep: (ms: number) => Promise<void>
  private maxAttempts: number
  private inflight = new Map<string, Promise<unknown>>()

  constructor(protected db: DB | null, private base: JsonApiOptions) {
    this.bucket = new TokenBucket(base.ratePer10s, base.ratePer10s / 10_000)
    this.fetch = base.fetchImpl || fetch
    this.sleep = base.sleep || ((ms) => new Promise((r) => setTimeout(r, ms)))
    this.maxAttempts = base.maxAttempts || 5
  }

  buildUrl(path: string, params: Record<string, string | number> = {}) {
    const u = new URL(path.replace(/^\//, ''), this.base.baseUrl)
    const defaults = this.base.defaultParams?.() || {}
    for (const [k, v] of Object.entries(defaults)) if (!(k in params)) u.searchParams.set(k, v)
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v))
    return u
  }

  async get<T>(path: string, params: Record<string, string | number> = {}, ttlMs = 0): Promise<T> {
    const url = this.buildUrl(path, params)
    const cacheKey = this.base.name + ':' + url.pathname + '?' +
      [...url.searchParams].filter(([k]) => k !== 'api_key').map(([k, v]) => `${k}=${v}`).sort().join('&')

    if (ttlMs > 0 && this.db) {
      const row = this.db.select().from(tmdbCache).where(eq(tmdbCache.key, cacheKey)).get()
      if (row && row.expiresAt > Date.now()) return JSON.parse(row.body) as T
    }
    // склеюємо однакові паралельні запити
    const pending = this.inflight.get(cacheKey)
    if (pending) return pending as Promise<T>

    const p = this.fetchWithRetry<T>(url).then((data) => {
      if (ttlMs > 0 && this.db) {
        const body = JSON.stringify(data)
        this.db.insert(tmdbCache).values({ key: cacheKey, body, expiresAt: Date.now() + ttlMs })
          .onConflictDoUpdate({ target: tmdbCache.key, set: { body, expiresAt: Date.now() + ttlMs } }).run()
      }
      return data
    }).finally(() => this.inflight.delete(cacheKey))
    this.inflight.set(cacheKey, p)
    return p
  }

  private async fetchWithRetry<T>(url: URL): Promise<T> {
    let lastErr: unknown
    const name = this.base.name.toUpperCase()
    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      const wait = this.bucket.take()
      if (wait > 0) {
        await this.sleep(wait)
        this.bucket.take()
      }
      try {
        const res = await this.fetch(url, {
          headers: { accept: 'application/json', ...(this.base.headers?.() || {}) },
          signal: AbortSignal.timeout(15_000),
        })
        if (res.ok) return (await res.json()) as T
        if (res.status === 404) throw new ApiNotFound(`${name} 404 ${url.pathname}`)
        if (res.status === 401 || res.status === 403) throw new Error(`${name} ${res.status}: invalid API key`)
        if (res.status === 429 || res.status >= 500) {
          const ra = Number(res.headers.get('retry-after'))
          lastErr = new Error(`${name} ${res.status}`)
          await this.sleep(ra > 0 ? ra * 1000 : backoff(attempt))
          continue
        }
        throw new Error(`${name} ${res.status} ${url.pathname}`)
      } catch (e) {
        if (e instanceof ApiNotFound || (e instanceof Error && e.message.startsWith(`${name} 4`))) throw e
        lastErr = e
        if (attempt < this.maxAttempts) await this.sleep(backoff(attempt))
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error(`${name} request failed`)
  }

  purgeCache(now = Date.now()) {
    this.db?.delete(tmdbCache).where(lt(tmdbCache.expiresAt, now)).run()
  }
}

export interface TmdbOptions {
  apiKey: string
  lang: string
  ratePer10s: number
  fetchImpl?: typeof fetch
  sleep?: (ms: number) => Promise<void>
  maxAttempts?: number
}

// TMDB: v3 ключ (api_key у query) або v4 read token (Bearer)
export class Tmdb extends JsonApi {
  constructor(db: DB | null, opts: TmdbOptions) {
    const bearer = opts.apiKey.startsWith('eyJ')
    super(db, {
      name: 'tmdb',
      baseUrl: 'https://api.themoviedb.org/3/',
      ratePer10s: opts.ratePer10s,
      fetchImpl: opts.fetchImpl,
      sleep: opts.sleep,
      maxAttempts: opts.maxAttempts,
      headers: (): Record<string, string> => (bearer ? { authorization: `Bearer ${opts.apiKey}` } : {}),
      defaultParams: (): Record<string, string> => (bearer ? { language: opts.lang } : { api_key: opts.apiKey, language: opts.lang }),
    })
  }
}

// 1s, 2s, 4s, 8s… + jitter, максимум 60s
export function backoff(attempt: number) {
  const base = Math.min(60_000, 1000 * 2 ** (attempt - 1))
  return base + Math.floor(Math.random() * 250)
}
