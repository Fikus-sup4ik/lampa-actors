import { describe, it, expect, beforeEach } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { openDb, type DB } from '../src/db/client.js'
import { buildApp } from '../src/http/app.js'
import { loadConfig } from '../src/config.js'
import { consumeLinkCode } from '../src/core/link.js'
import { chatsForPerson, listForChat, unsubscribeChat } from '../src/core/subscriptions.js'

const DEVICE = '0b7c2f0e-1d2a-4c3b-8e9f-0a1b2c3d4e5f'

const config = loadConfig({
  BOT_TOKEN: '123456:TEST-TOKEN-xxxxxxxx',
  TMDB_API_KEY: 'tmdb-test-key-0000',
  DATABASE_PATH: ':memory:',
  LOG_LEVEL: 'silent',
} as NodeJS.ProcessEnv)

let db: DB
let app: FastifyInstance

beforeEach(async () => {
  db = openDb(':memory:').db
  app = await buildApp({ db, config, botUsername: () => 'actors_test_bot' })
})

async function link(chatId = 777) {
  const r = await app.inject({ method: 'POST', url: '/link/code', payload: { device_id: DEVICE, lang: 'uk-UA' } })
  expect(r.statusCode).toBe(200)
  const body = r.json()
  expect(body.deep_link).toBe(`https://t.me/actors_test_bot?start=${body.code}`)
  expect(body.code).toMatch(/^[A-Za-z0-9]{12}$/)

  const pending = await app.inject({ url: `/link/status?code=${body.code}&secret=${body.poll_secret}` })
  expect(pending.json()).toEqual({ status: 'pending' })

  expect(consumeLinkCode(db, body.code, chatId, { tz: 'Europe/Kyiv', lang: 'uk' })).toEqual({ ok: true, deviceId: DEVICE })

  const linked = await app.inject({ url: `/link/status?code=${body.code}&secret=${body.poll_secret}` })
  const token = linked.json().token
  expect(linked.json().status).toBe('linked')
  expect(token).toBeTruthy()

  // токен видається лише один раз
  const again = await app.inject({ url: `/link/status?code=${body.code}&secret=${body.poll_secret}` })
  expect(again.json()).toEqual({ status: 'linked' })
  return { token, code: body.code }
}

const auth = (token: string) => ({ authorization: `Bearer ${token}`, 'x-device-id': DEVICE })

describe('link flow', () => {
  it('rejects wrong secret and reused code', async () => {
    const r = await app.inject({ method: 'POST', url: '/link/code', payload: { device_id: DEVICE } })
    const { code } = r.json()
    const bad = await app.inject({ url: `/link/status?code=${code}&secret=wrong-secret-123` })
    expect(bad.statusCode).toBe(404)
    consumeLinkCode(db, code, 1, { tz: 'UTC', lang: 'uk' })
    expect(consumeLinkCode(db, code, 2, { tz: 'UTC', lang: 'uk' })).toEqual({ ok: false, reason: 'used' })
  })

  it('expires codes', () => {
    const now = Date.now()
    expect(consumeLinkCode(db, 'nope', 1, { tz: 'UTC', lang: 'uk' }, now)).toEqual({ ok: false, reason: 'not_found' })
  })

  it('rejects non-uuid device id', async () => {
    const r = await app.inject({ method: 'POST', url: '/link/code', payload: { device_id: 'abc' } })
    expect(r.statusCode).toBe(400)
  })
})

describe('subscriptions API', () => {
  it('requires auth', async () => {
    const r = await app.inject({ url: '/subscriptions' })
    expect(r.statusCode).toBe(401)
  })

  it('merges with last-write-wins, deletes, and is visible to bot', async () => {
    const { token } = await link()
    const t = Date.now() - 10_000
    const put = await app.inject({
      method: 'PUT', url: '/subscriptions', headers: auth(token),
      payload: { items: [
        { id: 6384, name: 'Keanu Reeves', profile_path: '/k.jpg', favorite: true, rating: 9, added: t, updated: t, deleted: false },
        { id: 2975, name: 'Laurence Fishburne', profile_path: null, favorite: true, rating: 0, added: t, updated: t + 1, deleted: false },
      ] },
    })
    expect(put.statusCode).toBe(200)
    const items = put.json().items
    expect(items).toHaveLength(2)
    // лишається один улюблений — найсвіжіший
    expect(items.filter((i: { favorite: boolean }) => i.favorite).map((i: { id: number }) => i.id)).toEqual([2975])

    // старіший запис не перезаписує новіший
    await app.inject({
      method: 'PUT', url: '/subscriptions', headers: auth(token),
      payload: { items: [{ id: 6384, name: 'Old', updated: t - 5000, deleted: true }] },
    })
    const got = await app.inject({ url: '/subscriptions', headers: auth(token) })
    expect(got.json().items.find((i: { id: number }) => i.id === 6384).name).toBe('Keanu Reeves')

    expect(listForChat(db, 777).map((s) => s.id).sort()).toEqual([2975, 6384])
    expect(chatsForPerson(db, 6384)).toEqual([777])

    // відписка з бота → надгробок, видимий ТВ
    unsubscribeChat(db, 777, 6384)
    const after = await app.inject({ url: '/subscriptions', headers: auth(token) })
    expect(after.json().items.find((i: { id: number }) => i.id === 6384).deleted).toBe(true)

    const del = await app.inject({ method: 'DELETE', url: '/subscriptions/2975', headers: auth(token) })
    expect(del.json()).toEqual({ ok: true })
    expect(listForChat(db, 777)).toEqual([])
  })

  it('accepts JSON sent as form-urlencoded (jQuery default)', async () => {
    const { token } = await link()
    const r = await app.inject({
      method: 'PUT', url: '/subscriptions',
      headers: { ...auth(token), 'content-type': 'application/x-www-form-urlencoded' },
      payload: JSON.stringify({ items: [{ id: 1, name: 'A', updated: Date.now() }] }),
    })
    expect(r.statusCode).toBe(200)
    expect(r.json().items).toHaveLength(1)
  })

  it('CORS preflight is allowed', async () => {
    const r = await app.inject({
      method: 'OPTIONS', url: '/subscriptions',
      headers: { origin: 'http://lampa.mx', 'access-control-request-method': 'PUT', 'access-control-request-headers': 'authorization,x-device-id,content-type' },
    })
    expect(r.statusCode).toBe(204)
    expect(r.headers['access-control-allow-origin']).toBe('http://lampa.mx')
  })
})
