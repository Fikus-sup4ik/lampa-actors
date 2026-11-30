// Cloudflare Worker «Lampa Актори»: API для плагіна, Telegram webhook, міні-застосунок, доступ для GitHub Actions.
// Секрети: BOT_TOKEN, WEBHOOK_SECRET, INTERNAL_SECRET, TRAKT_CLIENT_ID (wrangler secret put …)
import { Telegram } from './telegram'
import { safeEqual, verifyInitData } from './crypto'
import {
  authenticate, createLinkCode, deleteForDevice, exportUsers, listForChat, listForDevice,
  mergeForDevice, pollLinkStatus, rateLimit, unlinkDevice, type SubDTO,
} from './db'
import { appUrl, handleUpdate, subsMessage } from './bot'

export interface Env {
  DB: D1Database
  BOT_TOKEN: string
  WEBHOOK_SECRET: string
  INTERNAL_SECRET: string
  TRAKT_CLIENT_ID: string
  BOT_USERNAME: string
  APP_URL: string
  WORKER_URL: string
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'access-control-allow-headers': 'Content-Type, Authorization, X-Device-Id, X-Telegram-Init-Data',
  'access-control-max-age': '86400',
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS } })
}

async function readJson<T>(req: Request): Promise<T | null> {
  const text = await req.text()
  if (text.length > 512 * 1024) return null
  try { return text ? (JSON.parse(text) as T) : ({} as T) } catch { return null }
}

function cleanItems(raw: unknown): SubDTO[] | null {
  if (!raw || typeof raw !== 'object' || !Array.isArray((raw as { items?: unknown }).items)) return null
  const items = (raw as { items: unknown[] }).items
  if (items.length > 2000) return null
  return items.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object').map((x) => ({
    id: Math.floor(Number(x.id)),
    name: String(x.name ?? '').slice(0, 300),
    profile_path: String(x.profile_path ?? '').slice(0, 300),
    favorite: !!x.favorite,
    rating: Number(x.rating) || 0,
    added: Number(x.added) || 0,
    updated: Number(x.updated) || 0,
    deleted: !!x.deleted,
  })).filter((x) => x.id > 0)
}

async function notifySubs(env: Env, chatId: number | null, added: { id: number; name: string }[], removed: { id: number; name: string }[]) {
  if (!chatId) return
  const tg = new Telegram(env.BOT_TOKEN)
  for (const text of subsMessage(added, removed)) await tg.send(chatId, text).catch(() => {})
}

// Налаштування бота: webhook (із секретним заголовком), команди, кнопка меню, опис
export async function setupBot(env: Env, origin: string): Promise<Record<string, string>> {
  const tg = new Telegram(env.BOT_TOKEN)
  const results: Record<string, string> = {}
  const step = async (name: string, fn: () => Promise<unknown>) => {
    try { await fn(); results[name] = 'ok' } catch (e) { results[name] = (e as Error).message }
  }
  await step('webhook', () => tg.call('setWebhook', {
    url: `${origin}/tg/webhook`, secret_token: env.WEBHOOK_SECRET,
    allowed_updates: ['message', 'callback_query', 'my_chat_member'],
  }))
  await step('commands', () => tg.call('setMyCommands', { commands: [
    { command: 'start', description: 'Головне меню' },
    { command: 'list', description: 'Мої актори і відписка' },
    { command: 'help', description: 'Як підписатися на актора' },
  ] }))
  await step('menu', () => tg.call('setChatMenuButton', { menu_button: { type: 'web_app', text: '🎭 Мої актори', web_app: { url: appUrl(env, origin) } } }))
  await step('description', () => tg.call('setMyDescription', { description:
    '🎭 Сповіщення про нові ролі ваших акторів з Lampa: нові фільми й серіали, анонси, релізи, дні народження.\n\n' +
    'Натисніть «Почати», а потім у Lampa — «Мої актори» → «Підключити Telegram».' }))
  await step('short', () => tg.call('setMyShortDescription', { short_description: 'Нові ролі ваших акторів з Lampa: релізи, анонси, дні народження.' }))
  return results
}

function cleanEnv(rawEnv: Env): Env {
  // секрети могли записатися з невидимим переносом рядка (PowerShell → wrangler) — обрізаємо
  return {
    ...rawEnv,
    BOT_TOKEN: (rawEnv.BOT_TOKEN || '').trim(),
    WEBHOOK_SECRET: (rawEnv.WEBHOOK_SECRET || '').trim(),
    INTERNAL_SECRET: (rawEnv.INTERNAL_SECRET || '').trim(),
    TRAKT_CLIENT_ID: (rawEnv.TRAKT_CLIENT_ID || '').trim(),
  }
}

export default {
  // Самовідновлення: раз на 10 хв перевіряємо, що webhook вказує на цей Worker; якщо ні — налаштовуємо бота
  async scheduled(_ev: ScheduledController, rawEnv: Env, _ctx: ExecutionContext): Promise<void> {
    const env = cleanEnv(rawEnv)
    if (!env.BOT_TOKEN || !env.WEBHOOK_SECRET) { console.log('setup: secrets missing'); return }
    const origin = (env.WORKER_URL || '').replace(/\/+$/, '')
    try {
      const info = await new Telegram(env.BOT_TOKEN).call<{ url?: string }>('getWebhookInfo')
      if (info.url === `${origin}/tg/webhook`) return
      console.log('setup: webhook was', info.url || '(none)', '→ configuring')
    } catch (e) {
      console.log('setup: getWebhookInfo failed:', (e as Error).message)
    }
    console.log('setup results', JSON.stringify(await setupBot(env, origin)))
  },
  async fetch(req: Request, rawEnv: Env, ctx: ExecutionContext): Promise<Response> {
    const env = cleanEnv(rawEnv)
    const url = new URL(req.url)
    const path = url.pathname.replace(/\/+$/, '') || '/'
    const ip = req.headers.get('cf-connecting-ip') || 'unknown'
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })

    if (path === '/' || path === '/health') return json({ ok: true, bot: env.BOT_USERNAME })

    // ---------- Telegram webhook (перевірка секретного заголовка) ----------
    if (path === '/tg/webhook' && req.method === 'POST') {
      const secret = req.headers.get('x-telegram-bot-api-secret-token') || ''
      if (!env.WEBHOOK_SECRET || !safeEqual(secret, env.WEBHOOK_SECRET)) return new Response('forbidden', { status: 403 })
      const update = await readJson<Parameters<typeof handleUpdate>[0]>(req)
      if (update) ctx.waitUntil(handleUpdate(update, new Telegram(env.BOT_TOKEN), env, url.origin).catch((e) => console.error('update', e)))
      return new Response('ok')
    }

    // ---------- прив'язка пристрою ----------
    if (path === '/link/code' && req.method === 'POST') {
      if (!(await rateLimit(env.DB, 'code:' + ip, 10, 60_000))) return json({ error: 'too_many_requests' }, 429)
      const body = await readJson<{ device_id?: string }>(req)
      if (!body || !UUID_RE.test(body.device_id || '')) return json({ error: 'bad_request' }, 400)
      const { code, pollSecret, expiresAt } = await createLinkCode(env.DB, body.device_id!)
      return json({ code, poll_secret: pollSecret, expires_at: expiresAt, bot: env.BOT_USERNAME, deep_link: `https://t.me/${env.BOT_USERNAME}?start=${code}` })
    }
    if (path === '/link/status' && req.method === 'GET') {
      if (!(await rateLimit(env.DB, 'poll:' + ip, 120, 60_000))) return json({ error: 'too_many_requests' }, 429)
      const code = url.searchParams.get('code') || '', secret = url.searchParams.get('secret') || ''
      if (code.length < 4 || code.length > 64 || secret.length < 10 || secret.length > 200) return json({ error: 'bad_request' }, 400)
      const st = await pollLinkStatus(env.DB, code, secret)
      if (st.status === 'invalid') return json({ status: 'invalid' }, 404)
      return json(st)
    }

    // ---------- міні-застосунок: список актора за підписом Telegram ----------
    if (path === '/app/me' && req.method === 'GET') {
      const userId = await verifyInitData(req.headers.get('x-telegram-init-data') || '', env.BOT_TOKEN)
      if (!userId) return json({ error: 'unauthorized' }, 401)
      const actors = (await listForChat(env.DB, userId)).map((s) => ({ id: s.id, name: s.name }))
      return json({ actors, trakt_key: env.TRAKT_CLIENT_ID || '' })
    }

    // ---------- доступ для GitHub Actions та налаштування бота (INTERNAL_SECRET) ----------
    if (path.startsWith('/internal/')) {
      const auth = req.headers.get('authorization') || ''
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : ''
      if (!env.INTERNAL_SECRET || !token || !safeEqual(token, env.INTERNAL_SECRET)) return json({ error: 'unauthorized' }, 401)
      if (path === '/internal/users' && req.method === 'GET') return json({ users: await exportUsers(env.DB) })
      if (path === '/internal/setup' && req.method === 'POST') return json(await setupBot(env, url.origin))
      return json({ error: 'not_found' }, 404)
    }

    // ---------- захищені маршрути пристрою ----------
    const bearer = req.headers.get('authorization') || ''
    const device = await authenticate(env.DB, req.headers.get('x-device-id') || '', bearer.startsWith('Bearer ') ? bearer.slice(7) : '')
    const needsDevice = ['/subscriptions', '/link/unlink', '/feed', '/settings', '/backup'].some((p) => path === p || path.startsWith(p + '/'))
    if (needsDevice && !device) return json({ error: 'unauthorized' }, 401)

    if (device) {
      if (path === '/subscriptions' && req.method === 'GET') return json({ items: await listForDevice(env.DB, device.id), server_time: Date.now() })
      if (path === '/subscriptions' && req.method === 'PUT') {
        const items = cleanItems(await readJson(req))
        if (!items) return json({ error: 'bad_request' }, 400)
        const res = await mergeForDevice(env.DB, device.id, items)
        if (res.added.length || res.removed.length) ctx.waitUntil(notifySubs(env, device.chat_id, res.added, res.removed))
        return json({ items: res.items, server_time: Date.now() })
      }
      const del = path.match(/^\/subscriptions\/(\d+)$/)
      if (del && req.method === 'DELETE') {
        const removed = await deleteForDevice(env.DB, device.id, Number(del[1]))
        if (removed) ctx.waitUntil(notifySubs(env, device.chat_id, [], [removed]))
        return json({ ok: true })
      }
      if (path === '/link/unlink' && req.method === 'POST') {
        await unlinkDevice(env.DB, device.id)
        return json({ ok: true })
      }
      if (path === '/feed') return json({ items: [] }) // плагін тоді рахує стрічку локально
      if (path === '/settings') return json({ ok: true })
      if (path === '/backup' && req.method === 'POST' && device.chat_id) {
        const items = (await listForDevice(env.DB, device.id)).filter((s) => !s.deleted)
        const body = JSON.stringify({ version: 1, exported_at: new Date().toISOString(), subscriptions: items }, null, 2)
        await new Telegram(env.BOT_TOKEN).sendDocument(device.chat_id, 'lampa-actors-backup.json', body, `💾 Бекап підписок (${items.length})`)
        return json({ ok: true, count: items.length })
      }
    }

    return json({ error: 'not_found' }, 404)
  },
}
