// Наскрізний тест: підписка → перший знімок (тиша) → нова робота → черга → відправка.
import { describe, it, expect, beforeEach } from 'vitest'
import { eq } from 'drizzle-orm'
import { openDb, type DB } from '../src/db/client.js'
import { Tmdb, TokenBucket } from '../src/tmdb/client.js'
import { TmdbSource } from '../src/sources/index.js'
import { runCheck } from '../src/jobs/checkCredits.js'
import { runDispatch } from '../src/jobs/dispatch.js'
import { runBirthdays } from '../src/jobs/birthdays.js'
import { createLinkCode, consumeLinkCode } from '../src/core/link.js'
import { mergeForDevice, unsubscribeChat } from '../src/core/subscriptions.js'
import { notifications, tgUsers } from '../src/db/schema.js'
import { ChatGoneError, type Sender } from '../src/jobs/sender.js'

const DEVICE = '1b7c2f0e-1d2a-4c3b-8e9f-0a1b2c3d4e5f'
const CHAT = 4242

let db: DB
let cast: object[]
let person: object
let calls: string[]
let sent: { chatId: number; kind: string; body: string }[]

const fakeFetch = (async (url: URL | string) => {
  const u = new URL(String(url))
  calls.push(u.pathname)
  const body = u.pathname.endsWith('/combined_credits') ? { cast } : person
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } })
}) as typeof fetch

const sender: Sender = {
  async photo(chatId, _url, html) { sent.push({ chatId, kind: 'photo', body: html }) },
  async text(chatId, html) { sent.push({ chatId, kind: 'text', body: html }) },
}

const noPause = async () => {}
let clock = Date.parse('2026-11-29T12:00:00Z') // 14:00 у Києві
const now = () => clock

function tmdb() {
  return new TmdbSource(new Tmdb(db, { apiKey: 'k'.repeat(32), lang: 'uk-UA', ratePer10s: 1000, fetchImpl: fakeFetch, sleep: noPause }))
}
const check = () => runCheck(db, tmdb(), { maxAgeDays: 365, creditsTtlMs: 0, now })
const dispatch = () => runDispatch(db, sender, { digestHour: 10, now, pause: noPause })

beforeEach(() => {
  db = openDb(':memory:').db
  calls = []
  sent = []
  clock = Date.parse('2026-11-29T12:00:00Z')
  person = { id: 6384, name: 'Кіану Рівз', profile_path: '/k.jpg', birthday: '1964-09-02', deathday: null }
  cast = [
    { id: 603, media_type: 'movie', title: 'Матриця', original_title: 'The Matrix', release_date: '1999-03-31', character: 'Neo', order: 0, vote_average: 8.2, poster_path: '/m.jpg' },
  ]
  const { code } = createLinkCode(db, DEVICE, 'uk')
  consumeLinkCode(db, code, CHAT, { tz: 'Europe/Kyiv', lang: 'uk' })
  mergeForDevice(db, DEVICE, [{ id: 6384, name: 'Keanu', profile_path: '', favorite: false, rating: 0, added: clock, updated: clock, deleted: false }])
})

describe('pipeline', () => {
  it('first snapshot is silent, new work is delivered once with poster', async () => {
    await check()
    await dispatch()
    expect(sent).toEqual([])

    cast.push({ id: 1, media_type: 'movie', title: 'Новий фільм', original_title: 'New Film', release_date: '2026-11-20', character: 'John', order: 1, vote_average: 7.5, poster_path: '/n.jpg' })
    clock += 6 * 3_600_000
    const r = await check()
    expect(r.queued).toBe(1)

    await dispatch()
    expect(sent).toHaveLength(1)
    expect(sent[0].kind).toBe('photo')
    expect(sent[0].body).toContain('Нова робота')
    expect(sent[0].body).toContain('Кіану Рівз')
    expect(sent[0].body).toContain('<b>Новий фільм</b> (2026)')
    expect(sent[0].body).toContain('Роль: John')
    expect(sent[0].body).toContain('⭐ 7.5')
    expect(sent[0].body).toContain('https://www.themoviedb.org/movie/1')

    // повторна перевірка й розсилка — без дублів
    clock += 6 * 3_600_000
    await check()
    await dispatch()
    expect(sent).toHaveLength(1)
  })

  it('announce then release', async () => {
    await check()
    cast.push({ id: 2, media_type: 'tv', name: 'Серіал', original_name: 'Series', first_air_date: '2026-12-03', character: 'Bob', vote_average: 0, poster_path: '' })
    clock += 3_600_000
    await check()
    await dispatch()
    expect(sent.map((s) => s.kind)).toEqual(['text']) // без постера — текстом
    expect(sent[0].body).toContain('Анонс')
    expect(sent[0].body).toContain('Серіал')
    expect(sent[0].body).toContain('03.12.2026')

    clock = Date.parse('2026-12-03T08:00:00Z')
    await check()
    await dispatch()
    expect(sent).toHaveLength(2)
    expect(sent[1].body).toContain('Вже вийшло')
  })

  it('quiet hours hold messages until morning', async () => {
    db.update(tgUsers).set({ quietFrom: 23, quietTo: 8 }).where(eq(tgUsers.chatId, CHAT)).run()
    await check()
    cast.push({ id: 3, media_type: 'movie', title: 'Нічний', release_date: '2026-11-25', poster_path: '' })
    clock = Date.parse('2026-11-29T22:00:00Z') // 00:00 у Києві
    await check()
    await dispatch()
    expect(sent).toEqual([])
    clock = Date.parse('2026-11-30T06:00:00Z') // 08:00 у Києві
    await dispatch()
    expect(sent).toHaveLength(1)
  })

  it('digest groups everything into one message per day', async () => {
    db.update(tgUsers).set({ digest: true }).where(eq(tgUsers.chatId, CHAT)).run()
    await check()
    cast.push(
      { id: 4, media_type: 'movie', title: 'A', release_date: '2026-11-25', poster_path: '/a.jpg' },
      { id: 5, media_type: 'movie', title: 'B', release_date: '2027-01-01', poster_path: '/b.jpg' },
    )
    clock = Date.parse('2026-11-30T06:00:00Z') // 08:00 Києва — ще рано
    await check()
    await dispatch()
    expect(sent).toEqual([])
    clock = Date.parse('2026-11-30T08:00:00Z') // 10:00 Києва
    await dispatch()
    expect(sent).toHaveLength(1)
    expect(sent[0].kind).toBe('text')
    expect(sent[0].body).toContain('Дайджест')
    expect(sent[0].body).toContain('🎬')
    expect(sent[0].body).toContain('📢')
    // нові події того ж дня чекають до завтра
    cast.push({ id: 6, media_type: 'movie', title: 'C', release_date: '2026-11-28', poster_path: '' })
    clock += 3_600_000
    await check()
    await dispatch()
    expect(sent).toHaveLength(1)
    clock += 24 * 3_600_000
    await dispatch()
    expect(sent).toHaveLength(2)
  })

  it('unsubscribe before delivery cancels the notification', async () => {
    db.update(tgUsers).set({ digest: true }).where(eq(tgUsers.chatId, CHAT)).run()
    await check()
    cast.push({ id: 7, media_type: 'movie', title: 'D', release_date: '2026-11-25' })
    clock += 60_000
    await check()
    unsubscribeChat(db, CHAT, 6384, clock + 1)
    clock = Date.parse('2026-11-30T08:00:00Z')
    await dispatch()
    expect(sent).toEqual([])
    expect(db.select().from(notifications).all().map((n) => n.status)).toEqual(['cancelled'])
  })

  it('resubscribe after a gap takes a fresh silent snapshot', async () => {
    await check()
    unsubscribeChat(db, CHAT, 6384, clock + 1)
    clock += 3_600_000
    await check() // нікого не перевіряємо, знімок скинуто
    cast.push({ id: 8, media_type: 'movie', title: 'E', release_date: '2026-11-28' })
    mergeForDevice(db, DEVICE, [{ id: 6384, name: 'Keanu', profile_path: '', favorite: false, rating: 0, added: clock, updated: clock + 10, deleted: false }])
    clock += 3_600_000
    await check()
    await dispatch()
    expect(sent).toEqual([])
  })

  it('blocked bot marks chat and stops retries', async () => {
    await check()
    cast.push({ id: 9, media_type: 'movie', title: 'F', release_date: '2026-11-25' })
    clock += 60_000
    await check()
    const blocking: Sender = { async photo() { throw new ChatGoneError('blocked') }, async text() { throw new ChatGoneError('blocked') } }
    await runDispatch(db, blocking, { digestHour: 10, now, pause: noPause })
    expect(db.select().from(tgUsers).get()!.blocked).toBe(true)
    expect(db.select().from(notifications).get()!.status).toBe('failed')
  })

  it('transient send error is retried with backoff', async () => {
    await check()
    cast.push({ id: 10, media_type: 'movie', title: 'G', release_date: '2026-11-25' })
    clock += 60_000
    await check()
    let fail = true
    const flaky: Sender = { async photo() {}, async text(chatId, html) { if (fail) throw new Error('ETIMEDOUT'); sent.push({ chatId, kind: 'text', body: html }) } }
    await runDispatch(db, flaky, { digestHour: 10, now, pause: noPause })
    const n = db.select().from(notifications).get()!
    expect(n.status).toBe('pending')
    expect(n.attempts).toBe(1)
    expect(n.nextAttemptAt).toBeGreaterThan(clock)
    fail = false
    await runDispatch(db, flaky, { digestHour: 10, now, pause: noPause })
    expect(sent).toEqual([]) // ще не час
    clock = n.nextAttemptAt
    await runDispatch(db, flaky, { digestHour: 10, now, pause: noPause })
    expect(sent).toHaveLength(1)
  })

  it('birthday notification once a year', async () => {
    await check() // підтягує деталі актора з днем народження
    clock = Date.parse('2026-09-02T07:00:00Z')
    expect(runBirthdays(db, clock)).toBe(1)
    expect(runBirthdays(db, clock + 3_600_000)).toBe(0)
    await dispatch()
    expect(sent).toHaveLength(1)
    expect(sent[0].body).toContain('62-річчя')
  })
})

describe('tmdb client', () => {
  it('caches responses and retries on 429/5xx', async () => {
    db = openDb(':memory:').db
    let n = 0
    const flaky = (async () => {
      n++
      if (n === 1) return new Response('', { status: 429, headers: { 'retry-after': '1' } })
      if (n === 2) return new Response('', { status: 503 })
      return new Response(JSON.stringify({ ok: n }), { status: 200 })
    }) as typeof fetch
    const sleeps: number[] = []
    const c = new Tmdb(db, { apiKey: 'k'.repeat(32), lang: 'uk-UA', ratePer10s: 100, fetchImpl: flaky, sleep: async (ms) => { sleeps.push(ms) } })
    expect(await c.get('person/1', {}, 60_000)).toEqual({ ok: 3 })
    expect(sleeps[0]).toBe(1000) // Retry-After
    expect(await c.get('person/1', {}, 60_000)).toEqual({ ok: 3 }) // з кешу
    expect(n).toBe(3)
  })

  it('does not retry 404', async () => {
    let n = 0
    const nf = (async () => { n++; return new Response('', { status: 404 }) }) as typeof fetch
    const c = new Tmdb(null, { apiKey: 'k'.repeat(32), lang: 'uk-UA', ratePer10s: 100, fetchImpl: nf, sleep: async () => {} })
    await expect(c.get('person/0')).rejects.toThrow()
    expect(n).toBe(1)
  })

  it('uses bearer auth for v4 tokens and api_key for v3', () => {
    const v3 = new Tmdb(null, { apiKey: 'k'.repeat(32), lang: 'en-US', ratePer10s: 1 })
    expect(v3.buildUrl('person/1').searchParams.get('api_key')).toBe('k'.repeat(32))
    const v4 = new Tmdb(null, { apiKey: 'eyJhbGciOi.xxx', lang: 'en-US', ratePer10s: 1 })
    expect(v4.buildUrl('person/1').searchParams.has('api_key')).toBe(false)
  })

  it('token bucket throttles', () => {
    let t = 0
    const b = new TokenBucket(2, 2 / 10_000, () => t)
    expect(b.take()).toBe(0)
    expect(b.take()).toBe(0)
    expect(b.take()).toBe(5000)
    t = 5000
    expect(b.take()).toBe(0)
  })
})
