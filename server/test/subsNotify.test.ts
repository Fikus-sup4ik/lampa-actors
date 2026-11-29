import { describe, it, expect } from 'vitest'
import { openDb } from '../src/db/client.js'
import { buildApp } from '../src/http/app.js'
import { loadConfig } from '../src/config.js'
import { createLinkCode, consumeLinkCode, pollLinkStatus } from '../src/core/link.js'
import { mergeWithChanges } from '../src/core/subscriptions.js'
import { formatSubsChange } from '../src/bot/subsMessage.js'

const DEVICE = '3b7c2f0e-1d2a-4c3b-8e9f-0a1b2c3d4e5f'
const sub = (id: number, name: string, updated: number, deleted = false) =>
  ({ id, name, profile_path: '', favorite: false, rating: 0, added: 1, updated, deleted })

describe('mergeWithChanges', () => {
  it('reports only real additions and removals', () => {
    const { db } = openDb(':memory:')
    let r = mergeWithChanges(db, DEVICE, [sub(1, 'A', 10), sub(2, 'B', 10)])
    expect(r.added.map((x) => x.id)).toEqual([1, 2])
    expect(r.removed).toEqual([])
    // повторна синхронізація тих самих даних — без змін
    r = mergeWithChanges(db, DEVICE, [sub(1, 'A', 10), sub(2, 'B', 10)])
    expect(r.added).toEqual([])
    // відписка від B, підписка на C, старіший запис для A ігнорується
    r = mergeWithChanges(db, DEVICE, [sub(1, 'A', 5, true), sub(2, 'B', 20, true), sub(3, 'C', 20)])
    expect(r.added.map((x) => x.id)).toEqual([3])
    expect(r.removed.map((x) => x.id)).toEqual([2])
    // повторна підписка на B
    r = mergeWithChanges(db, DEVICE, [sub(2, 'B', 30)])
    expect(r.added.map((x) => x.name)).toEqual(['B'])
  })
})

describe('formatSubsChange', () => {
  it('one, many, removed; escapes names; caps long lists', () => {
    expect(formatSubsChange('uk', [{ id: 6384, name: 'Кіану <Рівз>' }], [])).toEqual([
      '🔔 Підписка: <b>Кіану &lt;Рівз&gt;</b>\nПовідомлятиму про нові ролі, анонси й релізи.',
    ])
    const many = formatSubsChange('uk', [{ id: 1, name: 'A' }, { id: 2, name: 'B' }], [{ id: 3, name: 'C' }])
    expect(many[0]).toContain('Підписки з Lampa (2)')
    expect(many[0]).toContain('<a href="https://www.themoviedb.org/person/1">A</a>')
    expect(many[1]).toContain('Відписка: <b>C</b>')
    const lots = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, name: 'P' + i }))
    const msg = formatSubsChange('en', lots, [])[0]
    expect(msg).toContain('Subscriptions from Lampa (25)')
    expect(msg).toContain('…and 5 more')
    expect(formatSubsChange('uk', [], [])).toEqual([])
  })
})

describe('PUT /subscriptions notifies the bot', () => {
  it('calls notifySubs with changes for linked devices only', async () => {
    const { db } = openDb(':memory:')
    const calls: unknown[] = []
    const config = loadConfig({ BOT_TOKEN: '123:abcdefghij', TRAKT_CLIENT_ID: 'trakt-client-id-1', LOG_LEVEL: 'silent' } as NodeJS.ProcessEnv)
    const app = await buildApp({
      db, config, botUsername: () => 'b',
      notifySubs: async (chatId, added, removed) => { calls.push({ chatId, added: added.map((a) => a.id), removed: removed.map((r) => r.id) }) },
    })
    const { code, pollSecret } = createLinkCode(db, DEVICE)
    consumeLinkCode(db, code, 99, { tz: 'UTC', lang: 'uk' })
    const st = pollLinkStatus(db, code, pollSecret)
    const token = st.status === 'linked' ? st.token! : ''
    const headers = { authorization: `Bearer ${token}`, 'x-device-id': DEVICE }

    await app.inject({ method: 'PUT', url: '/subscriptions', headers, payload: { items: [sub(1, 'A', 10), sub(2, 'B', 10)] } })
    await app.inject({ method: 'PUT', url: '/subscriptions', headers, payload: { items: [sub(1, 'A', 10), sub(2, 'B', 10)] } })
    await app.inject({ method: 'DELETE', url: '/subscriptions/1', headers })
    await app.inject({ method: 'DELETE', url: '/subscriptions/1', headers }) // уже видалено — тиша
    await new Promise((r) => setTimeout(r, 10))
    expect(calls).toEqual([
      { chatId: 99, added: [1, 2], removed: [] },
      { chatId: 99, added: [], removed: [1] },
    ])
  })
})
