import { describe, it, expect } from 'vitest'
import './setup.js'
import { parseClaims, heightOf, relationKey, sortAwards } from '../src/api/wikidata.js'
import { groupByYear, ageInYear } from '../src/screens/chrono.js'

const snak = (id, q) => ({ mainsnak: { datavalue: { value: { id } } }, rank: 'normal', qualifiers: q })
const time = (y) => [{ datavalue: { value: { time: '+' + y + '-01-01T00:00:00Z' } } }]

describe('wikidata', () => {
  it('parses family in order, dedupes, keeps marriage years', () => {
    const r = parseClaims({
      P40: [snak('Q3'), snak('Q4')],
      P26: [snak('Q1', { P580: time(1992), P582: time(1995) }), snak('Q2', { P580: time(1997) })],
      P451: [snak('Q2')],
      P22: [snak('Q5')],
      P166: [snak('Q10'), snak('Q10'), snak('Q11')],
      P27: [snak('Q30')],
      P2048: [{ mainsnak: { datavalue: { value: { amount: '+1.88' } } } }],
    })
    expect(r.family.map((f) => f.kind + ':' + f.qid)).toEqual(['spouse:Q1', 'spouse:Q2', 'child:Q3', 'child:Q4', 'father:Q5'])
    expect(r.family[0]).toMatchObject({ from: 1992, to: 1995 })
    expect(r.awards).toEqual(['Q10', 'Q11'])
    expect(r.countries).toEqual(['Q30'])
    expect(r.height).toBe(188)
  })
  it('major awards first, Razzie last', () => {
    expect(sortAwards(['MTV Movie Award', 'Golden Raspberry Award', 'Премія «Оскар» за найкращу чоловічу роль', 'Golden Globe Award'])).toEqual(
      ['Премія «Оскар» за найкращу чоловічу роль', 'Golden Globe Award', 'MTV Movie Award', 'Golden Raspberry Award'])
  })
  it('height in cm and nonsense', () => {
    expect(heightOf([{ mainsnak: { datavalue: { value: { amount: '+175' } } } }])).toBe(175)
    expect(heightOf([{ mainsnak: { datavalue: { value: { amount: '+5000' } } } }])).toBe(0)
    expect(heightOf(undefined)).toBe(0)
  })
  it('relation labels by gender and divorce', () => {
    expect(relationKey({ kind: 'spouse', gender: 'f' })).toBe('actors_rel_wife')
    expect(relationKey({ kind: 'spouse', gender: 'f', to: 1995 })).toBe('actors_rel_wife_ex')
    expect(relationKey({ kind: 'child', gender: 'm' })).toBe('actors_rel_son')
    expect(relationKey({ kind: 'sibling', gender: '' })).toBe('actors_rel_sibling')
  })
})

describe('chronology', () => {
  const c = (id, d, tv) => ({ id, media_type: tv ? 'tv' : 'movie', release_date: tv ? undefined : d, first_air_date: tv ? d : undefined, character: 'X', vote_count: 100 })
  it('groups by year desc, upcoming first, type filter', () => {
    const cast = [c(1, '1999-03-01'), c(2, '2010-05-01', true), c(3, '2010-01-01'), c(4, '2030-01-01'), c(5, '')]
    const g = groupByYear(cast, 'all', '2026-12-03')
    expect(g.map((x) => x.year)).toEqual(['soon', '2010', '1999'])
    expect(g[1].items.map((x) => x.id)).toEqual([2, 3])
    expect(g[0].items.map((x) => x.id)).toEqual([4, 5])
    expect(groupByYear(cast, 'tv', '2026-12-03').map((x) => x.year)).toEqual(['2010'])
  })
  it('drops tv credits dated before the actor could act', () => {
    const g = groupByYear([c(1, '1972-01-01', true), c(2, '1990-01-01')], 'all', '2026-12-03', 1968)
    expect(g.map((x) => x.year)).toEqual(['1990'])
  })
  it('age in year', () => {
    expect(ageInYear('1964-09-02', '1999')).toBe(35)
    expect(ageInYear('', '1999')).toBe(0)
  })
})
