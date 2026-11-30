// Бот усередині Lampa: підключення за кодом, команди, сповіщення (Telegram імітується).
import { describe, it, expect, beforeEach, vi } from 'vitest'

const calls = []
let updates = []

// Імітація XMLHttpRequest → Telegram Bot API
class FakeXHR {
  open(method, url) { this.url = url }
  setRequestHeader() {}
  send(body) {
    const m = this.url.match(/\/bot([^/]+)\/(\w+)$/)
    const method = m[2]
    const params = JSON.parse(body || '{}')
    calls.push({ token: m[1], method, params })
    let result = true
    if (method === 'getMe') result = { username: 'absolute_actor_bot' }
    if (method === 'getUpdates') { result = updates; updates = [] }
    if (method === 'sendMessage' || method === 'sendPhoto') result = { message_id: calls.length }
    this.status = 200
    this.responseText = JSON.stringify({ ok: true, result })
    setTimeout(() => this.onload(), 0)
  }
}
globalThis.XMLHttpRequest = FakeXHR
globalThis.Lampa.Storage.listener = { follow() {} }
globalThis.Lampa.Api = { img: (p, s) => `https://image.tmdb.org/t/p/${s}${p}` }
globalThis.Lampa.Notice = { pushNotice: vi.fn() }

const tg = await import('../src/tg_direct.js')
const notify = await import('../src/notify.js')
const store = await import('../src/store.js')

const TOKEN = '123456789:AAEMKtestTOKENabcdefghijklmnop'
const tick = () => new Promise((r) => setTimeout(r, 5))
const msg = (id, chat, text) => ({ update_id: id, message: { chat: { id: chat, type: 'private' }, text } })

describe('tg_direct', () => {
  beforeEach(() => {
    for (const k of Object.keys(globalThis.__lampaMem)) delete globalThis.__lampaMem[k]
    calls.length = 0
    updates = []
  })

  it('validates token format', () => {
    Lampa.Storage.set('actors_bot_token', 'nope')
    expect(tg.configured()).toBe(false)
    Lampa.Storage.set('actors_bot_token', TOKEN)
    expect(tg.configured()).toBe(true)
    expect(tg.linked()).toBe(false)
  })

  it('full link flow and commands', async () => {
    Lampa.Storage.set('actors_bot_token', TOKEN)
    store.subscribe({ id: 6384, name: 'Кіану Рівз' })
    let info = null, linked = false
    tg.startLink((i) => { info = i }, () => {}, () => { linked = true })
    await tick()
    updates = [msg(10, 777, info.code)] // код надіслано текстом (запасний шлях)
    // наступне опитування
    await new Promise((r) => setTimeout(r, 3100))
    expect(linked).toBe(true)
    expect(tg.chatId()).toBe(777)
    const sent = calls.filter((c) => c.method === 'sendMessage').map((c) => c.params.text)
    expect(sent[0]).toContain('Lampa підключено')
    expect(sent[1]).toContain('Кіану Рівз')
    expect(Lampa.Storage.get('actors_bot_offset')).toBe(11)
  }, 10000)

  it('only the linked chat can use commands; /stop unlinks', async () => {
    Lampa.Storage.set('actors_bot_token', TOKEN)
    Lampa.Storage.set('actors_bot_chat', 777)
    let info
    tg.startLink((i) => { info = i }, () => {}, () => {})
    await tick()
    tg.cancelLink()
    calls.length = 0
    updates = [msg(20, 999, '/list'), msg(21, 777, '/list'), msg(22, 777, '/stop')]
    tg.startLink(() => {}, () => {}, () => {}) // запускає опитування
    await tick(); await tick()
    const sent = calls.filter((c) => c.method === 'sendMessage')
    expect(sent.map((c) => c.params.chat_id)).toEqual([777, 777])
    expect(sent[1].params.text).toContain('вимкнено')
    expect(tg.linked()).toBe(false)
    void info
  })
})

describe('notify', () => {
  beforeEach(() => {
    for (const k of Object.keys(globalThis.__lampaMem)) delete globalThis.__lampaMem[k]
    calls.length = 0
    Lampa.Notice.pushNotice.mockClear()
  })

  it('sends a poster to Telegram and a Lampa notice once', async () => {
    Lampa.Storage.set('actors_bot_token', TOKEN)
    Lampa.Storage.set('actors_bot_chat', 777)
    notify.init()
    const ev = {
      kind: 'new_work',
      person: { id: 6384, name: 'Кіану Рівз', profile_path: '/k.jpg' },
      credit: { id: 1, media_type: 'movie', title: 'Новий фільм', release_date: '2026-11-20', character: 'John', vote_average: 7.46, poster_path: '/p.jpg' },
    }
    store.bus.send('actor_event', ev)
    store.bus.send('actor_event', ev) // дубль
    await new Promise((r) => setTimeout(r, 1500))
    const photos = calls.filter((c) => c.method === 'sendPhoto')
    expect(photos).toHaveLength(1)
    expect(photos[0].params.photo).toBe('https://image.tmdb.org/t/p/w500/p.jpg')
    expect(photos[0].params.caption).toContain('<b>Новий фільм</b> (2026)')
    expect(photos[0].params.caption).toContain('⭐ 7.5')
    expect(photos[0].params.caption).toContain('Роль: John')
    expect(Lampa.Notice.pushNotice).toHaveBeenCalledTimes(1)
    const notice = Lampa.Notice.pushNotice.mock.calls[0][1]
    expect(notice.card.id).toBe(1)
    expect(notice.author.name).toBe('Кіану Рівз')
  })

  it('telegramText for announcements shows the date', () => {
    const text = notify.telegramText({
      kind: 'announce', person: { name: 'A' },
      credit: { id: 2, media_type: 'tv', name: 'Серіал', first_air_date: '2027-03-05' },
    })
    expect(text).toContain('Анонс')
    expect(text).toContain('Серіал</b> (2027)')
    expect(text).toContain('05.03.2027')
    expect(text).toContain('themoviedb.org/tv/2')
  })
})

describe('pinned list for GitHub Actions', () => {
  it('builds text_link entities that point at the right names', () => {
    const subs = [{ id: 6384, name: 'Кіану Рівз', favorite: true }, { id: 1158, name: 'Al Pacino' }]
    const { text, entities } = tg.buildPinned(subs)
    expect(text).toContain('#lampa_actors')
    expect(entities.map((e) => [text.substr(e.offset, e.length), e.url])).toEqual([
      ['Кіану Рівз', 'https://www.themoviedb.org/person/6384'],
      ['Al Pacino', 'https://www.themoviedb.org/person/1158'],
    ])
  })
  it('sends and pins the list after linking, then edits it', async () => {
    Lampa.Storage.set('actors_bot_token', TOKEN)
    Lampa.Storage.set('actors_bot_chat', 777)
    Lampa.Storage.set('actors_bot_pin', '')
    calls.length = 0
    tg.syncPinned()
    await tick(); await tick()
    expect(calls.map((c) => c.method)).toEqual(['sendMessage', 'pinChatMessage'])
    expect(calls[1].params.disable_notification).toBe(true)
    calls.length = 0
    tg.syncPinned()
    await tick()
    expect(calls.map((c) => c.method)).toEqual(['editMessageText'])
  })
})
