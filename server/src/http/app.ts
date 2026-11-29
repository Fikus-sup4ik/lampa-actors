import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify'
import cors from '@fastify/cors'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Config } from '../config.js'
import type { DB } from '../db/client.js'
import { authenticate } from '../core/link.js'
import { linkRoutes } from './routes/link.js'
import { subscriptionRoutes } from './routes/subscriptions.js'
import { feedRoutes } from './routes/feed.js'
import { settingsRoutes } from './routes/settings.js'

export interface AppDeps {
  db: DB
  config: Config
  botUsername: () => string
  // надіслати JSON-бекап у Telegram (етап d)
  sendBackup?: (chatId: number, json: string) => Promise<void>
  // підтвердити в боті зміну підписок з ТВ
  notifySubs?: (chatId: number, added: { id: number; name: string }[], removed: { id: number; name: string }[]) => Promise<void>
}

declare module 'fastify' {
  interface FastifyRequest {
    device?: { id: string; chatId: number | null; tmdbLang: string }
  }
}

export async function buildApp(deps: AppDeps): Promise<FastifyInstance> {
  const app = Fastify({ logger: { level: deps.config.LOG_LEVEL }, bodyLimit: 512 * 1024, trustProxy: true })

  await app.register(cors, {
    origin: deps.config.CORS_ORIGIN === '*' ? true : deps.config.CORS_ORIGIN.split(','),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Device-Id'],
    maxAge: 86400,
  })

  // Lampa.Reguest (jQuery) може надіслати JSON-рядок як form-urlencoded/text — розбираємо як JSON
  const parseJsonish = (_req: FastifyRequest, body: string, done: (err: Error | null, value?: unknown) => void) => {
    if (!body) return done(null, {})
    try {
      done(null, JSON.parse(body))
    } catch {
      const err = new Error('Invalid JSON body') as Error & { statusCode: number }
      err.statusCode = 400
      done(err)
    }
  }
  app.addContentTypeParser(['text/plain', 'application/x-www-form-urlencoded'], { parseAs: 'string' }, parseJsonish)

  // Авторизація для захищених маршрутів
  app.decorate('requireDevice', async (req: FastifyRequest) => {
    const auth = req.headers.authorization || ''
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
    const deviceId = String(req.headers['x-device-id'] || '')
    const dev = token && deviceId ? authenticate(deps.db, deviceId, token) : null
    if (!dev) {
      const err = new Error('Unauthorized') as Error & { statusCode: number }
      err.statusCode = 401
      throw err
    }
    req.device = { id: dev.id, chatId: dev.chatId, tmdbLang: dev.tmdbLang }
  })

  app.get('/health', async () => ({ ok: true }))

  // Роздача зібраного плагіна: у Lampa можна вказати https://<сервер>/actors.js
  const pluginPath = resolve(deps.config.PLUGIN_FILE)
  app.get('/actors.js', async (_req, reply) => {
    if (!existsSync(pluginPath)) return reply.code(404).send({ error: 'plugin not built' })
    reply.header('Content-Type', 'application/javascript; charset=utf-8')
    reply.header('Cache-Control', 'public, max-age=300')
    reply.header('Last-Modified', statSync(pluginPath).mtime.toUTCString())
    return readFileSync(pluginPath, 'utf8')
  })

  await app.register(linkRoutes(deps))
  await app.register(subscriptionRoutes(deps))
  await app.register(feedRoutes(deps))
  await app.register(settingsRoutes(deps))

  return app
}

declare module 'fastify' {
  interface FastifyInstance {
    requireDevice: (req: FastifyRequest) => Promise<void>
  }
}
