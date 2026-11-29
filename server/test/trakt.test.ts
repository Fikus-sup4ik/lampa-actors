// Trakt як джерело: перетворення відповіді, пошук за TMDB ID, переклад назв, наскрізна перевірка.
import { describe, it, expect, beforeEach } from 'vitest'
import { eq } from 'drizzle-orm'
import { openDb, type DB } from '../src/db/client.js'
import { TraktSource, mapTraktCredits, imageUrl } from '../src/sources/trakt.js'
import { runCheck } from '../src/jobs/checkCredits.js'
import { runDispatch } from '../src/jobs/dispatch.js'
import { createLinkCode, consumeLinkCode } from '../src/core/link.js'
import { mergeForDevice } from '../src/core/subscriptions.js'
import { persons } from '../src/db/schema.js'
import { loadConfig } from '../src/config.js'
import type { Sender } from '../src/jobs/sender.js'

const movie = (tmdb: number, trakt: number, released: string | null, extra: Record<string, unknown> = {}) => ({
  character: 'Neo', characters: ['Neo'],
  movie: {
    title: `Movie ${tmdb}`, original_title: `Movie ${tmdb}`, year: released ? Number(released.slice(0, 4)) : 2027, released,
    rating: 7.84, genres: ['action'], ids: { trakt, slug: `m-${trakt}`, tmdb },
    images: { poster: [`media.trakt.tv/movies/${trakt}/medium/poster.webp`] }, ...extra,
  },
})
const show = (tmdb: number | null, trakt: number, first: string | null, extra: Record<string, unknown> = {}) => ({
  characters: ['Self - Host'], episode_count: 6,
  show: { title: `Show ${tmdb}`, first_aired: first, rating: 8, genres: ['documentary'], ids: { trakt, tmdb }, images: { poster: [] }, ...extra },
})

describe('mapTraktCredits', () => {
  it('maps to TMDB combined_credits shape and keeps trakt ids', () => {
    const { cast, traktIds } = mapTraktCredits(
      [movie(603, 481, '1999-03-31'), movie(9, 10, null, { year: 2028 }), { character: 'x', movie: { title: 'no tmdb', ids: { trakt: 1, tmdb: null } } } as never],
      [show(317494, 317799, '2026-07-12T04:00:00.000Z'), show(null, 5, null), show(77, 78, '2020-01-01T00:00:00Z', { genres: ['talk-show'] })],
    )
    expect(cast.map((c) => `${c.media_type}:${c.id}`)).toEqual(['movie:603', 'movie:9', 'tv:317494', 'tv:77'])
    expect(cast[0]).toMatchObject({ title: 'Movie 603', release_date: '1999-03-31', character: 'Neo', vote_average: 7.84, poster_path: 'https://media.trakt.tv/movies/481/medium/poster.webp' })
    expect(cast[1].release_date).toBe('2028-12-31') // лише рік — кінець року (поки що «анонс»)
    expect(cast[2]).toMatchObject({ name: 'Show 317494', first_air_date: '2026-07-12', character: 'Self - Host', poster_path: '' })
    expect(cast[3].genre_ids).toEqual([10767]) // ток-шоу → шум
    expect(traktIds.get('movie:603')).toBe(481)
  })

  it('imageUrl', () => {
    expect(imageUrl(['media.trakt.tv/a.webp'])).toBe('https://media.trakt.tv/a.webp')
    expect(imageUrl(['https://x/y.jpg'])).toBe('https://x/y.jpg')
    expect(imageUrl([])).toBe('')
  })
})

describe('config', () => {
  it('accepts Trakt without TMDB, ignores placeholder key', () => {
    const c = loadConfig({ BOT_TOKEN: '123:abcdefghij', TMDB_API_KEY: 'REPLACE_WITH_TMDB_KEY', TRAKT_CLIENT_ID: 'trakt-client-id-123' } as NodeJS.ProcessEnv)
    expect(c.TMDB_API_KEY).toBeUndefined()
    expect(c.TRAKT_CLIENT_ID).toBe('trakt-client-id-123')
  })
  it('requires at least one source', () => {
    expect(() => loadConfig({ BOT_TOKEN: '123:abcdefghij' } as NodeJS.ProcessEnv)).toThrow(/TRAKT_CLIENT_ID/)
  })
})

describe('TraktSource end-to-end', () => {
  const DEVICE = '2b7c2f0e-1d2a-4c3b-8e9f-0a1b2c3d4e5f'
  let db: DB
  let movies: ReturnType<typeof movie>[]
  let calls: string[]
  let headers: Record<string, string>
  let sent: string[]
  let clock = Date.parse('2026-11-29T12:00:00Z')

  const fetchImpl = (async (url: URL | string, init?: RequestInit) => {
    const u = new URL(String(url))
    calls.push(u.pathname)
    headers = init?.headers as Record<string, string>
    const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200 })
    if (u.pathname === '/search/tmdb/6384') return json([{ type: 'person', person: { ids: { trakt: 7134, tmdb: 6384, slug: 'keanu-reeves' }, name: 'Keanu Reeves' } }])
    if (u.pathname === '/people/7134') return json({ name: 'Keanu Reeves', birthday: '1964-09-02', death: null, images: { headshot: ['media.trakt.tv/people/7134/headshot.webp'] } })
    if (u.pathname === '/people/7134/movies') return json({ cast: movies })
    if (u.pathname === '/people/7134/shows') return json({ cast: [] })
    if (u.pathname === '/movies/999/translations/uk') return json([{ title: 'Новий фільм', language: 'uk' }])
    return new Response('', { status: 404 })
  }) as typeof fetch

  const sender: Sender = {
    async photo(_c, url, html) { sent.push(url + '\n' + html) },
    async text(_c, html) { sent.push(html) },
  }

  beforeEach(() => {
    db = openDb(':memory:').db
    calls = []
    sent = []
    clock = Date.parse('2026-11-29T12:00:00Z')
    movies = [movie(603, 481, '1999-03-31')]
    const { code } = createLinkCode(db, DEVICE, 'uk')
    consumeLinkCode(db, code, 42, { tz: 'Europe/Kyiv', lang: 'uk' })
    mergeForDevice(db, DEVICE, [{ id: 6384, name: 'Кіану Рівз', profile_path: '', favorite: false, rating: 0, added: clock, updated: clock, deleted: false }])
  })

  it('first snapshot silent, new work localized with poster, sends with api key header', async () => {
    const src = new TraktSource(db, { clientId: 'cid-123456789', ratePer10s: 1000, fetchImpl, sleep: async () => {} })
    const opts = { maxAgeDays: 365, creditsTtlMs: 0, lang: 'uk-UA', now: () => clock }
    await runCheck(db, src, opts)
    expect(headers['trakt-api-key']).toBe('cid-123456789')
    expect(headers['trakt-api-version']).toBe('2')
    // ім'я з підписки (українською) не перезаписано англійським
    expect(db.select().from(persons).where(eq(persons.id, 6384)).get()!.name).toBe('Кіану Рівз')
    expect(db.select().from(persons).where(eq(persons.id, 6384)).get()!.birthday).toBe('1964-09-02')

    movies.push(movie(1234, 999, '2026-11-20', { title: 'New Film', original_title: 'New Film' }))
    clock += 6 * 3_600_000
    const r = await runCheck(db, src, opts)
    expect(r.queued).toBe(1)
    expect(calls).toContain('/movies/999/translations/uk')

    await runDispatch(db, sender, { digestHour: 10, now: () => clock, pause: async () => {} })
    expect(sent).toHaveLength(1)
    expect(sent[0]).toContain('https://media.trakt.tv/movies/999/medium/poster.webp')
    expect(sent[0]).toContain('<b>Новий фільм</b> (2026)')
    expect(sent[0]).toContain('Кіану Рівз')
    expect(sent[0]).toContain('https://www.themoviedb.org/movie/1234')

    // наступна перевірка не повертає англійську назву і не дублює сповіщення
    clock += 6 * 3_600_000
    const again = await runCheck(db, src, opts)
    expect(again.queued).toBe(0)
  })
})
