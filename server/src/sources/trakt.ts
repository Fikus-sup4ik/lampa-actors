// Trakt.tv як джерело фільмографій (https://trakt.docs.apiary.io).
// Потрібен лише Client ID застосунку з developer.trakt.tv. У відповідях є TMDB ID кожної
// роботи, дата виходу, рейтинг, жанри та постери. Назви — англійською, тому для нових
// робіт окремо запитуємо переклад.
import type { DB } from '../db/client.js'
import type { StoredCredit, TmdbCastCredit } from '../core/diff.js'
import { ApiNotFound, JsonApi } from '../tmdb/client.js'
import type { CreditSource, PersonInfo } from './index.js'

const DAY = 86_400_000

// жанри Trakt → id жанрів TMDB, які фільтруються як шум (новини, реаліті, ток-шоу)
const NOISE_GENRES: Record<string, number> = { news: 10763, reality: 10764, 'talk-show': 10767 }

interface TraktIds { trakt: number; slug?: string; tmdb?: number | null; imdb?: string | null }
interface TraktImages { poster?: string[]; headshot?: string[] }
interface TraktMovie {
  title: string; original_title?: string | null; year?: number | null; released?: string | null
  rating?: number; genres?: string[]; ids: TraktIds; images?: TraktImages
}
interface TraktShow {
  title: string; original_title?: string | null; year?: number | null; first_aired?: string | null
  rating?: number; genres?: string[]; ids: TraktIds; images?: TraktImages
}
interface CastItem<T> { character?: string; characters?: string[]; episode_count?: number; movie?: T; show?: T }

export interface TraktOptions {
  clientId: string
  ratePer10s: number
  fetchImpl?: typeof fetch
  sleep?: (ms: number) => Promise<void>
}

export function imageUrl(list?: string[]): string {
  const p = list && list[0]
  if (!p) return ''
  return /^https?:\/\//.test(p) ? p : `https://${p}`
}

function genreIds(genres?: string[]): number[] {
  return (genres || []).map((g) => NOISE_GENRES[g]).filter((x): x is number => !!x)
}

function role(item: CastItem<unknown>): string {
  return (item.characters && item.characters.length ? item.characters : [item.character || '']).filter(Boolean).join(' / ')
}

/** Чисте перетворення відповіді Trakt у формат TMDB combined_credits */
export function mapTraktCredits(
  movies: CastItem<TraktMovie>[], shows: CastItem<TraktShow>[],
): { cast: TmdbCastCredit[]; traktIds: Map<string, number> } {
  const cast: TmdbCastCredit[] = []
  const traktIds = new Map<string, number>()
  for (const it of movies) {
    const m = it.movie
    if (!m || !m.ids?.tmdb) continue
    traktIds.set(`movie:${m.ids.tmdb}`, m.ids.trakt)
    cast.push({
      id: m.ids.tmdb,
      media_type: 'movie',
      title: m.title,
      original_title: m.original_title || m.title,
      release_date: m.released || (m.year ? `${m.year}-12-31` : undefined),
      character: role(it),
      vote_average: m.rating || 0,
      poster_path: imageUrl(m.images?.poster),
      genre_ids: genreIds(m.genres),
    })
  }
  for (const it of shows) {
    const s = it.show
    if (!s || !s.ids?.tmdb) continue
    traktIds.set(`tv:${s.ids.tmdb}`, s.ids.trakt)
    cast.push({
      id: s.ids.tmdb,
      media_type: 'tv',
      name: s.title,
      original_name: s.original_title || s.title,
      first_air_date: s.first_aired ? s.first_aired.slice(0, 10) : undefined,
      character: role(it),
      vote_average: s.rating || 0,
      poster_path: imageUrl(s.images?.poster),
      genre_ids: genreIds(s.genres),
    })
  }
  return { cast, traktIds }
}

export class TraktSource implements CreditSource {
  readonly name = 'trakt' as const
  readonly api: JsonApi
  private traktIds = new Map<string, number>()

  constructor(db: DB | null, opts: TraktOptions) {
    this.api = new JsonApi(db, {
      name: 'trakt',
      baseUrl: 'https://api.trakt.tv/',
      ratePer10s: opts.ratePer10s,
      fetchImpl: opts.fetchImpl,
      sleep: opts.sleep,
      headers: () => ({
        'content-type': 'application/json',
        'trakt-api-version': '2',
        'trakt-api-key': opts.clientId,
        'user-agent': 'lampa-actors/1.0',
      }),
    })
  }

  /** TMDB person ID → Trakt ID (кешується на 30 днів) */
  private async traktPersonId(tmdbId: number): Promise<number> {
    const res = await this.api.get<{ person?: { ids: TraktIds } }[]>(`search/tmdb/${tmdbId}`, { type: 'person' }, 30 * DAY)
    const hit = res.find((r) => r.person?.ids?.tmdb === tmdbId) || res[0]
    if (!hit?.person) throw new ApiNotFound(`TRAKT person tmdb:${tmdbId}`)
    return hit.person.ids.trakt
  }

  async person(tmdbId: number, ttlMs: number): Promise<PersonInfo> {
    const id = await this.traktPersonId(tmdbId)
    const p = await this.api.get<{ name?: string; birthday?: string | null; death?: string | null; images?: TraktImages }>(
      `people/${id}`, { extended: 'full,images' }, ttlMs)
    return { name: p.name || '', profilePath: imageUrl(p.images?.headshot), birthday: p.birthday || null, deathday: p.death || null }
  }

  async credits(tmdbId: number, ttlMs: number): Promise<TmdbCastCredit[]> {
    const id = await this.traktPersonId(tmdbId)
    const [movies, shows] = await Promise.all([
      this.api.get<{ cast?: CastItem<TraktMovie>[] }>(`people/${id}/movies`, { extended: 'full,images' }, ttlMs),
      this.api.get<{ cast?: CastItem<TraktShow>[] }>(`people/${id}/shows`, { extended: 'full,images' }, ttlMs),
    ])
    const { cast, traktIds } = mapTraktCredits(movies.cast || [], shows.cast || [])
    for (const [k, v] of traktIds) this.traktIds.set(k, v)
    return cast
  }

  /** Переклад назв (lang: 'uk', 'en'…). Помилки ігноруються — лишається оригінальна назва. */
  async localize(credits: StoredCredit[], lang: string): Promise<void> {
    const code = lang.split(/[-_]/)[0].toLowerCase()
    if (!code || code === 'en') return
    for (const c of credits) {
      const traktId = this.traktIds.get(c.creditKey)
      if (!traktId) continue
      try {
        const kind = c.mediaType === 'tv' ? 'shows' : 'movies'
        const tr = await this.api.get<{ title?: string | null; language?: string }[]>(`${kind}/${traktId}/translations/${code}`, {}, 30 * DAY)
        const title = tr.find((t) => t.title)?.title
        if (title) c.title = title
      } catch {
        // немає перекладу — нічого страшного
      }
    }
  }
}
