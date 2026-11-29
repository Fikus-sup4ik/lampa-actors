// Порівняння фільмографій (чиста логіка, без БД і мережі).

export interface TmdbCastCredit {
  id: number
  media_type?: string
  title?: string
  name?: string
  original_title?: string
  original_name?: string
  release_date?: string
  first_air_date?: string
  character?: string
  order?: number
  vote_average?: number
  poster_path?: string | null
  adult?: boolean
  genre_ids?: number[]
}

export interface Credit {
  creditKey: string
  mediaType: 'movie' | 'tv'
  tmdbId: number
  title: string
  originalTitle: string
  releaseDate: string | null
  character: string
  castOrder: number | null
  voteAverage: number
  posterPath: string
}

export interface StoredCredit extends Credit {
  initial: boolean
  firstSeenAt: number
  announcedAt: number | null
  releasedAt: number | null
}

export type EventKind = 'new_work' | 'announce' | 'release'
export interface DiffEvent {
  kind: EventKind
  credit: StoredCredit
}

export interface DiffOptions {
  today: string // YYYY-MM-DD (UTC)
  now: number
  maxAgeDays: number // старіші «нові» роботи (додані в TMDB заднім числом) — без сповіщення
}

// Ток-шоу, новини, реаліті — шум
const NOISE_GENRES = new Set([10763, 10764, 10767])
// «Self», «Himself (archive footage)» тощо; \b не працює з кирилицею, тому явна межа
const SELF_RE = /^(self|himself|herself|themselves|себе|сам|сама)(\s|,|\(|-|$)|archive footage|архівн/i

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function normalizeCredits(cast: TmdbCastCredit[]): Credit[] {
  const byKey = new Map<string, Credit>()
  for (const c of cast || []) {
    if (!c || !c.id || c.adult) continue
    const mediaType = c.media_type === 'tv' ? 'tv' : c.media_type === 'movie' ? 'movie' : null
    if (!mediaType) continue
    if ((c.genre_ids || []).some((g) => NOISE_GENRES.has(g))) continue
    const character = (c.character || '').trim()
    if (SELF_RE.test(character)) continue

    const date = (mediaType === 'movie' ? c.release_date : c.first_air_date) || ''
    const key = `${mediaType}:${c.id}`
    const prev = byKey.get(key)
    if (prev) {
      // одна робота з кількома ролями: об'єднуємо ролі, беремо найвищу позицію в касті
      if (character && !prev.character.split(' / ').includes(character)) {
        prev.character = prev.character ? `${prev.character} / ${character}` : character
      }
      if (c.order != null && (prev.castOrder == null || c.order < prev.castOrder)) prev.castOrder = c.order
      continue
    }
    byKey.set(key, {
      creditKey: key,
      mediaType,
      tmdbId: c.id,
      title: (mediaType === 'movie' ? c.title : c.name) || c.original_title || c.original_name || '',
      originalTitle: (mediaType === 'movie' ? c.original_title : c.original_name) || '',
      releaseDate: DATE_RE.test(date) ? date : null,
      character,
      castOrder: c.order ?? null,
      voteAverage: Math.round((c.vote_average || 0) * 10) / 10,
      posterPath: c.poster_path || '',
    })
  }
  return [...byKey.values()]
}

export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86_400_000)
}

const isReleased = (date: string | null, today: string) => !!date && date <= today

/**
 * prev === null — перший знімок після підписки: зберігаємо мовчки.
 * Майбутні роботи з першого знімка позначаються як «анонсовані», щоб пізніше прийшло
 * сповіщення про реліз (але не про анонс).
 */
export function diffCredits(
  prev: Map<string, StoredCredit> | null,
  next: Credit[],
  opts: DiffOptions,
): { upserts: StoredCredit[]; events: DiffEvent[] } {
  const upserts: StoredCredit[] = []
  const events: DiffEvent[] = []

  for (const c of next) {
    const old = prev?.get(c.creditKey)

    if (!prev) {
      upserts.push({
        ...c,
        initial: true,
        firstSeenAt: opts.now,
        announcedAt: isReleased(c.releaseDate, opts.today) ? null : opts.now,
        releasedAt: null,
      })
      continue
    }

    if (!old) {
      if (isReleased(c.releaseDate, opts.today)) {
        const age = daysBetween(c.releaseDate as string, opts.today)
        const fresh = age <= opts.maxAgeDays
        const row: StoredCredit = { ...c, initial: !fresh, firstSeenAt: opts.now, announcedAt: null, releasedAt: null }
        upserts.push(row)
        if (fresh) events.push({ kind: 'new_work', credit: row })
      } else {
        const row: StoredCredit = { ...c, initial: false, firstSeenAt: opts.now, announcedAt: opts.now, releasedAt: null }
        upserts.push(row)
        events.push({ kind: 'announce', credit: row })
      }
      continue
    }

    // існуюча робота: оновлюємо змінні поля, перевіряємо настання релізу
    const row: StoredCredit = {
      ...old,
      ...c,
      initial: old.initial,
      firstSeenAt: old.firstSeenAt,
      announcedAt: old.announcedAt,
      releasedAt: old.releasedAt,
    }
    let changed =
      old.title !== c.title || old.releaseDate !== c.releaseDate || old.character !== c.character ||
      old.castOrder !== c.castOrder || old.voteAverage !== c.voteAverage || old.posterPath !== c.posterPath ||
      old.originalTitle !== c.originalTitle

    if (old.announcedAt && !old.releasedAt && isReleased(c.releaseDate, opts.today)) {
      row.releasedAt = opts.now
      changed = true
      events.push({ kind: 'release', credit: row })
    }
    if (changed) upserts.push(row)
  }

  // роботи, що зникли з TMDB, не видаляємо — інакше при поверненні буде повторне сповіщення
  return { upserts, events }
}
