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

describe('bot UI from Actions', () => {
  it('sets menu button with actor ids once, updates when list changes, sets profile once', async () => {
    const calls: { method: string; params: Record<string, unknown> }[] = []
    let pin = pinned([{ id: 6384, name: 'Кіану Рівз' }])
    const tg: Telegram = {
      async call<T>(method: string, params: Record<string, unknown>) {
        calls.push({ method, params })
        return (method === 'getChat' ? { pinned_message: pin } : true) as T
      },
    }
    const source: CreditSource = {
      name: 'trakt',
      api: new JsonApi(null, { name: 'x', baseUrl: 'https://x/', ratePer10s: 1 }),
      async person() { return { name: '', profilePath: '', birthday: null, deathday: null } },
      async credits() { return [] },
    }
    const state = emptyState()
    const deps = { tg, source, chatId: 5, lang: 'uk', sourceLang: 'uk-UA', maxAgeDays: 365, now: 1, sleep: async () => {},
      appUrl: 'https://fikus-sup4ik.github.io/lampa-actors/app/', appKey: 'cid' }
    await runActionsCheck(state, deps)
    await runActionsCheck(state, deps)
    const menus = calls.filter((c) => c.method === 'setChatMenuButton')
    expect(menus).toHaveLength(1)
    expect((menus[0].params.menu_button as { web_app: { url: string } }).web_app.url)
      .toBe('https://fikus-sup4ik.github.io/lampa-actors/app/?a=6384&k=cid')
    expect(calls.filter((c) => c.method === 'setMyDescription')).toHaveLength(1)
    pin = pinned([{ id: 6384, name: 'К' }, { id: 976, name: 'Д' }])
    await runActionsCheck(state, deps)
    expect(calls.filter((c) => c.method === 'setChatMenuButton')).toHaveLength(2)
  })
})

describe('runForUsers (worker mode, many users)', () => {
  it('checks each actor once and notifies every subscriber in their language', async () => {
    const { runForUsers } = await import('../src/actions/check.js')
    const calls: { method: string; params: Record<string, unknown> }[] = []
    const tg: Telegram = { async call<T>(method: string, params: Record<string, unknown>) { calls.push({ method, params }); return true as T } }
    const casts: Record<number, TmdbCastCredit[]> = {
      6384: [{ id: 603, media_type: 'movie', title: 'Матриця', release_date: '1999-03-31' }],
      976: [{ id: 345, media_type: 'movie', title: 'Форсаж', release_date: '2001-06-22' }],
    }
    let creditCalls = 0
    const source: CreditSource = {
      name: 'trakt', api: new JsonApi(null, { name: 'x', baseUrl: 'https://x/', ratePer10s: 1 }),
      async person() { return { name: '', profilePath: '', birthday: null, deathday: null } },
      async credits(id: number) { creditCalls++; return casts[id] },
    }
    const users = [
      { chat_id: 1, lang: 'uk', actors: [{ id: 6384, name: 'Кіану Рівз' }, { id: 976, name: 'Стейтем' }] },
      { chat_id: 2, lang: 'en', actors: [{ id: 6384, name: 'Keanu Reeves' }] },
    ]
    const state = emptyState()
    const deps = { tg, source, chatId: '', lang: 'uk', sourceLang: 'uk-UA', maxAgeDays: 365, sleep: async () => {} }
    let r = await runForUsers(state, users, { ...deps, now: Date.parse('2026-11-30T10:00:00Z') })
    expect(r).toMatchObject({ users: 2, actors: 2, sent: 0 })
    expect(creditCalls).toBe(2) // Кіану — один раз на двох

    casts[6384].push({ id: 1, media_type: 'movie', title: 'Новий', release_date: '2026-11-25' })
    r = await runForUsers(state, users, { ...deps, now: Date.parse('2026-11-30T13:00:00Z') })
    expect(r.sent).toBe(2)
    const sent = calls.filter((c) => c.method === 'sendMessage')
    expect(sent.map((c) => c.params.chat_id).sort()).toEqual([1, 2])
    expect(String(sent.find((c) => c.params.chat_id === 2)!.params.text)).toContain('New work')

    // відписка всіх від Стейтема — забуваємо
    r = await runForUsers(state, [users[1]], { ...deps, now: Date.parse('2026-11-30T16:00:00Z') })
    expect(Object.keys(state.persons)).toEqual(['6384'])
  })
})
