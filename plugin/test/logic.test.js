import { describe, it, expect, beforeEach } from 'vitest'
import { stats, applyFilter, common, isNoise, yearRange, rankCostars } from '../src/filmography.js'
import { applySnapshot, applyCheck } from '../src/local_check.js'
import { parse } from '../src/backup.js'
import * as store from '../src/store.js'

const m = (id, date, extra = {}) => ({ id, media_type: 'movie', title: 'M' + id, release_date: date, vote_average: 7, vote_count: 100, order: 5, character: 'Role', ...extra })
const tv = (id, date, extra = {}) => ({ id, media_type: 'tv', name: 'T' + id, first_air_date: date, vote_average: 8, vote_count: 100, character: 'Role', ...extra })

describe('isNoise', () => {
  it('detects self, archive footage and talk shows', () => {
    expect(isNoise(m(1, '2000-01-01', { character: 'Self' }))).toBe(true)
    expect(isNoise(m(1, '2000-01-01', { character: 'Himself (archive footage)' }))).toBe(true)
    expect(isNoise(m(1, '2000-01-01', { character: 'Neo (archive footage)' }))).toBe(true)
    expect(isNoise(tv(1, '2000-01-01', { genre_ids: [10767] }))).toBe(true)
    expect(isNoise(m(1, '2000-01-01', { character: 'Selfridge' }))).toBe(false)
    expect(isNoise(m(1, '2000-01-01', { character: 'Neo' }))).toBe(false)
  })
})

describe('stats', () => {
  it('counts works, average, best, latest and years, ignoring noise and future', () => {
    const cast = [
      m(1, '1999-03-31', { vote_average: 8.2 }),
      m(2, '2023-03-24', { vote_average: 7.7 }),
      tv(3, '2019-01-01', { vote_average: 9.0 }),
      m(4, '2030-01-01', { vote_average: 0, vote_count: 0 }),
      m(5, '1950-01-01', { character: 'Self' }),
      m(6, '2010-01-01', { vote_average: 9.9, vote_count: 3 }), // мало голосів
    ]
    const s = stats(cast, (c) => c.id === 1)
    expect(s.works).toBe(5)
    expect(s.movies).toBe(4)
    expect(s.tv).toBe(1)
    expect(s.avg).toBe(8.3) // (8.2+7.7+9.0)/3
    expect(s.best.id).toBe(1) // найкращий фільм (не серіал)
    expect(s.latest.id).toBe(2) // майбутні не враховуються
    expect([s.from, s.to]).toEqual([1999, 2023])
    expect(s.seen).toBe(1)
  })
})

describe('applyFilter', () => {
  const cast = [m(1, '1999-03-31', { order: 0, vote_average: 8.2 }), m(2, '2021-12-22', { order: 10, vote_average: 6.5 }), tv(3, '2019-01-01', { order: 1 }), m(4, '', { order: 0 }), m(5, '2004-01-01', { order: 0, character: 'Self' })]
  it('filters by type, years, rating and lead roles', () => {
    expect(applyFilter(cast, { type: 'tv' }).map((c) => c.id)).toEqual([3])
    expect(applyFilter(cast, { type: 'all', from: 2000, to: 2029 }).map((c) => c.id)).toEqual([2, 3, 5])
    expect(applyFilter(cast, { minRating: 7 }).map((c) => c.id)).toEqual([4, 3, 5, 1])
    expect(applyFilter(cast, { lead: true }).map((c) => c.id)).toEqual([4, 3, 1]) // без дати — вгорі; «Self» — не роль
  })
  it('yearRange', () => {
    expect(yearRange(cast)).toEqual({ min: 1999, max: 2021 })
  })
})

describe('common', () => {
  it('finds shared works and skips noise', () => {
    const a = [m(603, '1999-03-31', { character: 'Neo' }), m(1, '2003-05-15', { character: 'Neo' }), m(9, '2004-01-01', { character: 'Self' }), tv(603, '2020-01-01')]
    const b = [m(603, '1999-03-31', { character: 'Morpheus' }), m(1, '2003-05-15', { character: 'Morpheus' }), m(9, '2004-01-01', { character: 'Self' })]
    expect(common(a, b).map((x) => [x.credit.id, x.roleA, x.roleB])).toEqual([[1, 'Neo', 'Morpheus'], [603, 'Neo', 'Morpheus']])
  })
})

describe('applySnapshot (local new works)', () => {
  it('first snapshot is silent, later additions counted once', () => {
    let s = applySnapshot(null, ['movie:1', 'tv:2'])
    expect(s).toEqual({ base: ['movie:1', 'tv:2'], fresh: [] })
    s = applySnapshot(s, ['movie:1', 'tv:2', 'movie:3'])
    expect(s.fresh).toEqual(['movie:3'])
    s = applySnapshot(s, ['movie:1', 'tv:2', 'movie:3', 'movie:4'])
    expect(s.fresh).toEqual(['movie:3', 'movie:4'])
    s = applySnapshot(s, ['movie:1']) // зникли з TMDB — лічильник не зменшується
    expect(s.fresh).toEqual(['movie:3', 'movie:4'])
  })
})

describe('store', () => {
  beforeEach(() => {
    for (const k of Object.keys(globalThis.__lampaMem)) delete globalThis.__lampaMem[k]
  })

  it('subscribe / unsubscribe keeps a tombstone; one favorite', () => {
    store.subscribe({ id: 1, name: 'A' })
    store.subscribe({ id: 2, name: 'B' })
    store.setFavorite({ id: 1, name: 'A' }, true)
    store.setFavorite({ id: 2, name: 'B' }, true)
    expect(store.list().filter((s) => s.favorite).map((s) => s.id)).toEqual([2])
    store.unsubscribe(2)
    expect(store.list().map((s) => s.id)).toEqual([1])
    expect(store.raw().find((s) => s.id === 2)).toMatchObject({ deleted: true, favorite: false })
    expect(store.getFavorite()).toBeNull()
  })

  it('merge is last-write-wins and keeps local new_count', () => {
    store.subscribe({ id: 1, name: 'A' })
    store.setNewCount(1, 3)
    const local = store.raw()[0]
    store.merge([{ id: 1, name: 'Old', updated: local.updated - 1000, deleted: true }])
    expect(store.get(1).name).toBe('A')
    store.merge([{ id: 1, name: 'A2', rating: 7, updated: local.updated + 1000 }, { id: 5, name: 'New', updated: 1 }])
    expect(store.get(1)).toMatchObject({ name: 'A2', rating: 7, new_count: 3 })
    expect(store.get(5).name).toBe('New')
  })

  it('sorted: favorite first, then by mode', () => {
    store.subscribe({ id: 1, name: 'Bravo' })
    store.subscribe({ id: 2, name: 'Alpha' })
    store.subscribe({ id: 3, name: 'Charlie' })
    store.setNewCount(3, 5)
    store.setFavorite({ id: 1, name: 'Bravo' }, true)
    expect(store.sorted('name').map((s) => s.name)).toEqual(['Bravo', 'Alpha', 'Charlie'])
    expect(store.sorted('new').map((s) => s.name)).toEqual(['Bravo', 'Charlie', 'Alpha'])
  })
})

describe('backup.parse', () => {
  it('accepts object or array, validates ids', () => {
    expect(parse('[{"id":1,"name":"A"},{"id":"x"}]').map((s) => s.id)).toEqual([1])
    expect(parse('{"subscriptions":[{"id":2,"rating":15}]}')[0].rating).toBe(10)
    expect(() => parse('{"foo":1}')).toThrow()
    expect(() => parse('not json')).toThrow()
  })
  it('partial import does not wipe existing rating/favorite/name', () => {
    const existing = { 6384: { name: 'Кіану Рівз', rating: 9, favorite: true, added: 5 } }
    const [r] = parse('[{"id":6384,"name":"Keanu"}]', (id) => existing[id])
    expect(r).toMatchObject({ name: 'Кіану Рівз', rating: 9, favorite: true, added: 5, deleted: false })
  })
})

describe('rankCostars', () => {
  const p = (id, order = 1, extra = {}) => ({ id, name: 'P' + id, order, popularity: id, ...extra })
  it('counts shared works, skips self, extras and noise, sorts by count then popularity', () => {
    const works = [
      { credit: { title: 'Matrix' }, cast: [p(6384, 0), p(2975), p(530, 2), p(999, 40)] },
      { credit: { title: 'Reloaded' }, cast: [p(6384, 0), p(2975), p(530, 3), p(999, 41), p(2975, 5)] },
      { credit: { title: 'Revolutions' }, cast: [p(6384, 0), p(2975), p(77, 1, { character: 'Self' })] },
      { credit: { name: 'Show' }, cast: [p(530, 1), p(77, 1, { character: 'Self' })] },
    ]
    const r = rankCostars(6384, works)
    expect(r.map((e) => [e.person.id, e.count])).toEqual([[2975, 3], [530, 3]])
    expect(r[0].works).toEqual(['Matrix', 'Reloaded', 'Revolutions']) // дубль в одній роботі не рахується двічі
    expect(r.find((e) => e.person.id === 999)).toBeUndefined() // масовка (order 40+)
  })
  it('respects minCount and limit', () => {
    const works = [{ credit: { title: 'A' }, cast: [p(1), p(2)] }, { credit: { title: 'B' }, cast: [p(1)] }]
    expect(rankCostars(0, works).map((e) => e.person.id)).toEqual([1])
    expect(rankCostars(0, works, { minCount: 1, limit: 1 }).map((e) => e.person.id)).toEqual([1])
  })
})

describe('applyCheck (events on the TV, no server)', () => {
  const T = '2026-11-30'
  it('first snapshot is silent, remembers upcoming works', () => {
    const r = applyCheck(null, [m(1, '2000-01-01'), m(2, '2027-05-01'), m(3, undefined)], T)
    expect(r.events).toEqual([])
    expect(r.snap.upcoming).toEqual({ 'movie:2': '2027-05-01', 'movie:3': '' })
  })
  it('new work, announce, release once, old retroactive work silent, noise ignored', () => {
    let s = applyCheck(null, [m(1, '2000-01-01'), m(2, '2026-12-10')], T).snap
    let r = applyCheck(s, [m(1, '2000-01-01'), m(2, '2026-12-10'), m(4, '2026-11-20'), m(5, '2028-01-01'), m(6, '1995-01-01'), m(7, '2026-11-25', { character: 'Self' })], T)
    expect(r.events.map((e) => e.kind + ':' + e.credit.id)).toEqual(['new_work:4', 'announce:5'])
    expect(r.snap.fresh).toEqual(['movie:4', 'movie:5', 'movie:6'])
    s = r.snap
    r = applyCheck(s, [m(1, '2000-01-01'), m(2, '2026-12-10'), m(4, '2026-11-20'), m(5, '2028-01-01')], '2026-12-10')
    expect(r.events.map((e) => e.kind + ':' + e.credit.id)).toEqual(['release:2'])
    r = applyCheck(r.snap, [m(2, '2026-12-10')], '2026-12-11')
    expect(r.events).toEqual([])
  })
  it('postponed date is updated, release fires on the new date', () => {
    let s = applyCheck(null, [m(2, '2026-12-10')], T).snap
    let r = applyCheck(s, [m(2, '2027-02-01')], '2026-12-15')
    expect(r.events).toEqual([])
    expect(r.snap.upcoming['movie:2']).toBe('2027-02-01')
    r = applyCheck(r.snap, [m(2, '2027-02-01')], '2027-02-01')
    expect(r.events.map((e) => e.kind)).toEqual(['release'])
  })
})
