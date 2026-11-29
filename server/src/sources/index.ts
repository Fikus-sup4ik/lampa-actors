// Джерела фільмографій. Усі працюють з TMDB ID (їх використовує Lampa) і повертають
// роботи у форматі TMDB combined_credits, далі спільна логіка diff/format.
import type { DB } from '../db/client.js'
import type { Config } from '../config.js'
import type { StoredCredit, TmdbCastCredit } from '../core/diff.js'
import { JsonApi, Tmdb } from '../tmdb/client.js'
import { TraktSource } from './trakt.js'

export interface PersonInfo {
  name: string
  profilePath: string // шлях TMDB (/abc.jpg) або повний URL
  birthday: string | null
  deathday: string | null
}

export interface CreditSource {
  readonly name: 'tmdb' | 'trakt'
  readonly api: JsonApi
  person(tmdbPersonId: number, ttlMs: number): Promise<PersonInfo>
  credits(tmdbPersonId: number, ttlMs: number): Promise<TmdbCastCredit[]>
  /** Перекласти назви нових робіт (якщо джерело дає лише оригінальні назви) */
  localize?(credits: StoredCredit[], lang: string): Promise<void>
}

export class TmdbSource implements CreditSource {
  readonly name = 'tmdb' as const
  constructor(readonly api: Tmdb) {}

  async person(id: number, ttlMs: number): Promise<PersonInfo> {
    const d = await this.api.get<{ name?: string; profile_path?: string | null; birthday?: string | null; deathday?: string | null }>(`person/${id}`, {}, ttlMs)
    return { name: d.name || '', profilePath: d.profile_path || '', birthday: d.birthday || null, deathday: d.deathday || null }
  }

  async credits(id: number, ttlMs: number): Promise<TmdbCastCredit[]> {
    const json = await this.api.get<{ cast?: TmdbCastCredit[] }>(`person/${id}/combined_credits`, {}, ttlMs)
    return json.cast || []
  }
}

/** TMDB, якщо є ключ; інакше Trakt (потрібен лише Client ID, без особистих даних) */
export function createSource(db: DB, config: Config): CreditSource {
  if (config.TMDB_API_KEY) {
    return new TmdbSource(new Tmdb(db, { apiKey: config.TMDB_API_KEY, lang: config.TMDB_LANG, ratePer10s: config.TMDB_RATE_PER_10S }))
  }
  if (config.TRAKT_CLIENT_ID) {
    return new TraktSource(db, { clientId: config.TRAKT_CLIENT_ID, ratePer10s: config.TRAKT_RATE_PER_10S })
  }
  throw new Error('No credits source: set TMDB_API_KEY or TRAKT_CLIENT_ID')
}
