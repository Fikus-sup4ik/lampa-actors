import { describe, it, expect } from 'vitest'
import { parsePinned, PIN_MARKER } from '../src/actions/pinned.js'
import { emptyState, runActionsCheck, type Telegram } from '../src/actions/check.js'
import type { CreditSource } from '../src/sources/index.js'
import type { TmdbCastCredit } from '../src/core/diff.js'
import { JsonApi } from '../src/tmdb/client.js'

// закріплене повідомлення так, як його формує плагін
function pinned(actors: { id: number; name: string }[]) {
  let text = `📌 Мої актори (${actors.length}) ${PIN_MARKER}\n`
  const entities: { type: string; offset: number; length: number; url: string }[] = []
  for (const a of actors) {
    text += '• '
    entities.push({ type: 'text_link', offset: text.length, length: a.name.length, url: `https://www.themoviedb.org/person/${a.id}` })
    text += a.name + '\n'
  }
  return { text, entities }
}

describe('parsePinned', () => {
  it('extracts ids and names, ignores foreign pins', () => {
    expect(parsePinned(pinned([{ id: 6384, name: 'Кіану Рівз' }, { id: 1158, name: 'Al Pacino' }]))).toEqual([
      { id: 6384, name: 'Кіану Рівз' }, { id: 1158, name: 'Al Pacino' },
    ])
    expect(parsePinned({ text: 'щось інше' })).toBeNull()
    expect(parsePinned(null)).toBeNull()
  })
})

describe('runActionsCheck', () => {
  function setup() {
    const calls: { method: string; params: Record<string, unknown> }[] = []
    let pin = pinned([{ id: 6384, name: 'Кіану Рівз' }])
    const tg: Telegram = {
      async call<T>(method: string, params: Record<string, unknown>) {
        calls.push({ method, params })
        if (method === 'getChat') return { pinned_message: pin } as T
        return true as T
      },
    }
    const cast: TmdbCastCredit[] = [{ id: 603, media_type: 'movie', title: 'Матриця', release_date: '1999-03-31', character: 'Neo' }]
    const source: CreditSource = {
      name: 'tmdb',
      api: new JsonApi(null, { name: 'x', baseUrl: 'https://x/', ratePer10s: 1 }),
      async person() { return { name: 'Keanu', profilePath: '', birthday: '1964-09-02', deathday: null } },
      async credits() { return cast },
    }
    return { calls, tg, cast, source, setPin: (p: ReturnType<typeof pinned>) => { pin = p } }
  }

  it('silent first run, then new work with poster; unsubscribed actor forgotten; birthday once', async () => {
    const s = setup()
    const state = emptyState()
    const base = { tg: s.tg, source: s.source, chatId: 42, lang: 'uk', sourceLang: 'uk-UA', maxAgeDays: 365, sleep: async () => {} }

    let r = await runActionsCheck(state, { ...base, now: Date.parse('2026-11-30T10:00:00Z') })
    expect(r).toEqual({ actors: 1, sent: 0, errors: 0, listFound: true })
    expect(Object.keys(state.persons)).toEqual(['6384'])

    s.cast.push({ id: 1, media_type: 'movie', title: 'Новий фільм', release_date: '2026-11-20', character: 'John', vote_average: 7.5, poster_path: '/p.jpg' })
    r = await runActionsCheck(state, { ...base, now: Date.parse('2026-11-30T13:00:00Z') })
    expect(r.sent).toBe(1)
    const photo = s.calls.find((c) => c.method === 'sendPhoto')!
    expect(photo.params.photo).toBe('https://image.tmdb.org/t/p/w500/p.jpg')
    expect(photo.params.caption).toContain('<b>Новий фільм</b> (2026)')
    expect(photo.params.caption).toContain('Кіану Рівз')

    // повтор — без дублів
    r = await runActionsCheck(state, { ...base, now: Date.parse('2026-11-30T16:00:00Z') })
    expect(r.sent).toBe(0)

    // день народження раз на рік
    r = await runActionsCheck(state, { ...base, now: Date.parse('2027-09-02T08:00:00Z') })
    expect(r.sent).toBe(1)
    r = await runActionsCheck(state, { ...base, now: Date.parse('2027-09-02T11:00:00Z') })
    expect(r.sent).toBe(0)

    // відписка: актор зникає зі стану
    s.setPin(pinned([]))
    r = await runActionsCheck(state, { ...base, now: Date.parse('2027-09-03T08:00:00Z') })
    expect(Object.keys(state.persons)).toEqual([])
  })

  it('no pinned list — nothing happens', async () => {
    const s = setup()
    s.setPin({ text: 'інше', entities: [] })
    const r = await runActionsCheck(emptyState(), { tg: s.tg, source: s.source, chatId: 1, lang: 'uk', sourceLang: 'uk', maxAgeDays: 365, now: Date.now(), sleep: async () => {} })
    expect(r.listFound).toBe(false)
  })
})
