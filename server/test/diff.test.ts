import { describe, it, expect } from 'vitest'
import { diffCredits, normalizeCredits, daysBetween, type StoredCredit, type TmdbCastCredit } from '../src/core/diff.js'

const NOW = Date.parse('2026-11-29T12:00:00Z')
const TODAY = '2026-11-29'
const opts = { today: TODAY, now: NOW, maxAgeDays: 365 }

const movie = (id: number, date: string | undefined, extra: Partial<TmdbCastCredit> = {}): TmdbCastCredit => ({
  id, media_type: 'movie', title: `Movie ${id}`, original_title: `Orig ${id}`, release_date: date, character: 'Hero', order: 0, vote_average: 7.25, poster_path: `/p${id}.jpg`, ...extra,
})

function snapshot(cast: TmdbCastCredit[], now = NOW - 86_400_000, today = '2026-11-28') {
  const { upserts } = diffCredits(null, normalizeCredits(cast), { today, now, maxAgeDays: 365 })
  return new Map<string, StoredCredit>(upserts.map((u) => [u.creditKey, u]))
}

describe('normalizeCredits', () => {
  it('builds keys, merges duplicate roles, filters noise', () => {
    const out = normalizeCredits([
      movie(1, '2020-01-01', { character: 'Neo', order: 3 }),
      movie(1, '2020-01-01', { character: 'Thomas Anderson', order: 1 }),
      { id: 2, media_type: 'tv', name: 'Show', first_air_date: '2021-05-05', character: 'Self' },
      { id: 3, media_type: 'tv', name: 'Talk', first_air_date: '2021-05-05', character: 'Guest', genre_ids: [10767] },
      { id: 4, media_type: 'movie', title: 'Adult', adult: true },
      { id: 5, media_type: 'tv', name: 'Series', first_air_date: '', character: 'Villain', vote_average: 8.04 },
      { id: 6, media_type: 'person' } as TmdbCastCredit,
    ])
    expect(out.map((c) => c.creditKey)).toEqual(['movie:1', 'tv:5'])
    expect(out[0].character).toBe('Neo / Thomas Anderson')
    expect(out[0].castOrder).toBe(1)
    expect(out[0].voteAverage).toBe(7.3)
    expect(out[1].releaseDate).toBeNull()
    expect(out[1].title).toBe('Series')
  })
})

describe('diffCredits', () => {
  it('first snapshot sends nothing, future works marked as announced silently', () => {
    const { upserts, events } = diffCredits(null, normalizeCredits([movie(1, '2010-01-01'), movie(2, '2027-06-01'), movie(3, undefined)]), opts)
    expect(events).toEqual([])
    expect(upserts).toHaveLength(3)
    expect(upserts.every((u) => u.initial)).toBe(true)
    expect(upserts.find((u) => u.tmdbId === 1)!.announcedAt).toBeNull()
    expect(upserts.find((u) => u.tmdbId === 2)!.announcedAt).toBe(NOW)
    expect(upserts.find((u) => u.tmdbId === 3)!.announcedAt).toBe(NOW)
  })

  it('unchanged filmography produces no events and no writes', () => {
    const prev = snapshot([movie(1, '2010-01-01'), movie(2, '2025-01-01')])
    const r = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01'), movie(2, '2025-01-01')]), opts)
    expect(r.events).toEqual([])
    expect(r.upserts).toEqual([])
  })

  it('new released work → new_work; new future work → announce', () => {
    const prev = snapshot([movie(1, '2010-01-01')])
    const r = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01'), movie(2, '2026-10-01'), movie(3, '2027-03-01'), movie(4, undefined)]), opts)
    expect(r.events.map((e) => `${e.kind}:${e.credit.tmdbId}`)).toEqual(['new_work:2', 'announce:3', 'announce:4'])
    expect(r.events.every((e) => !e.credit.initial)).toBe(true)
  })

  it('old work added to TMDB retroactively is stored silently (anti-spam)', () => {
    const prev = snapshot([movie(1, '2010-01-01')])
    const r = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01'), movie(9, '1999-03-31')]), opts)
    expect(r.events).toEqual([])
    expect(r.upserts).toHaveLength(1)
    expect(r.upserts[0].initial).toBe(true) // не потрапить у стрічку
  })

  it('announced work → release exactly once when the date comes', () => {
    let prev = snapshot([movie(1, '2010-01-01')])
    const a = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01'), movie(2, '2026-12-05')]), opts)
    expect(a.events.map((e) => e.kind)).toEqual(['announce'])
    prev = new Map([...prev, ...a.upserts.map((u) => [u.creditKey, u] as const)])

    // до дати — нічого
    const before = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01'), movie(2, '2026-12-05')]), { ...opts, today: '2026-12-04' })
    expect(before.events).toEqual([])

    // у день релізу — release
    const day = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01'), movie(2, '2026-12-05')]), { ...opts, today: '2026-12-05', now: NOW + 6 * 86_400_000 })
    expect(day.events.map((e) => `${e.kind}:${e.credit.tmdbId}`)).toEqual(['release:2'])
    prev = new Map([...prev, ...day.upserts.map((u) => [u.creditKey, u] as const)])

    // наступного дня — більше не повторюється
    const after = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01'), movie(2, '2026-12-05')]), { ...opts, today: '2026-12-06' })
    expect(after.events).toEqual([])
  })

  it('future work from the first snapshot still gets a release notification', () => {
    const prev = snapshot([movie(2, '2026-12-05')])
    const r = diffCredits(prev, normalizeCredits([movie(2, '2026-12-05')]), { ...opts, today: '2026-12-05' })
    expect(r.events.map((e) => e.kind)).toEqual(['release'])
  })

  it('announce without date, date appears later in the past → release', () => {
    let prev = snapshot([])
    prev = new Map() // знімок є, але порожній
    const a = diffCredits(prev, normalizeCredits([movie(5, undefined)]), opts)
    expect(a.events.map((e) => e.kind)).toEqual(['announce'])
    prev = new Map(a.upserts.map((u) => [u.creditKey, u]))
    const b = diffCredits(prev, normalizeCredits([movie(5, '2026-11-20')]), opts)
    expect(b.events.map((e) => e.kind)).toEqual(['release'])
  })

  it('updates metadata without events (rating, poster, postponed date)', () => {
    let prev = snapshot([movie(1, '2010-01-01')])
    const a = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01'), movie(2, '2026-12-05')]), opts)
    prev = new Map([...prev, ...a.upserts.map((u) => [u.creditKey, u] as const)])
    const b = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01', { vote_average: 8.1 }), movie(2, '2027-02-01')]), { ...opts, today: '2026-12-05' })
    expect(b.events).toEqual([])
    expect(b.upserts.map((u) => [u.tmdbId, u.voteAverage, u.releaseDate])).toEqual([[1, 8.1, '2010-01-01'], [2, 7.3, '2027-02-01']])
  })

  it('removed and re-added work does not notify twice', () => {
    let prev = snapshot([movie(1, '2010-01-01')])
    const a = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01'), movie(2, '2026-11-01')]), opts)
    expect(a.events).toHaveLength(1)
    prev = new Map([...prev, ...a.upserts.map((u) => [u.creditKey, u] as const)])
    const gone = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01')]), opts)
    expect(gone.events).toEqual([])
    const back = diffCredits(prev, normalizeCredits([movie(1, '2010-01-01'), movie(2, '2026-11-01')]), opts)
    expect(back.events).toEqual([])
  })

  it('movie and tv with the same id are different works', () => {
    const prev = snapshot([movie(7, '2020-01-01')])
    const r = diffCredits(prev, normalizeCredits([movie(7, '2020-01-01'), { id: 7, media_type: 'tv', name: 'S', first_air_date: '2026-11-01' }]), opts)
    expect(r.events.map((e) => e.credit.creditKey)).toEqual(['tv:7'])
  })

  it('daysBetween', () => {
    expect(daysBetween('2025-11-29', '2026-11-29')).toBe(365)
  })
})
