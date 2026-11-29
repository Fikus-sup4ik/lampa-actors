import type { FastifyInstance } from 'fastify'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import type { AppDeps } from '../app.js'
import { tgUsers } from '../../db/schema.js'
import { listForDevice } from '../../core/subscriptions.js'

// Налаштування Telegram-чату, доступні з плагіна, + бекап у Telegram
export function settingsRoutes(deps: AppDeps) {
  return async function (app: FastifyInstance) {
    app.addHook('preHandler', app.requireDevice)

    app.get('/settings', async (req, reply) => {
      const chatId = req.device!.chatId
      if (!chatId) return reply.code(409).send({ error: 'not_linked' })
      const u = deps.db.select().from(tgUsers).where(eq(tgUsers.chatId, chatId)).get()
      if (!u) return reply.code(404).send({ error: 'not_found' })
      return { lang: u.lang, digest: u.digest, quiet_from: u.quietFrom, quiet_to: u.quietTo, tz: u.tz, birthdays: u.birthdays }
    })

    app.put('/settings', async (req, reply) => {
      const chatId = req.device!.chatId
      if (!chatId) return reply.code(409).send({ error: 'not_linked' })
      const b = z.object({ birthdays: z.boolean().optional(), digest: z.boolean().optional() }).safeParse(req.body)
      if (!b.success) return reply.code(400).send({ error: 'bad_request' })
      const set: Partial<typeof tgUsers.$inferInsert> = {}
      if (b.data.birthdays !== undefined) set.birthdays = b.data.birthdays
      if (b.data.digest !== undefined) set.digest = b.data.digest
      if (Object.keys(set).length) deps.db.update(tgUsers).set(set).where(eq(tgUsers.chatId, chatId)).run()
      return { ok: true }
    })

    // Експорт підписок: бот надсилає JSON-файл у чат
    app.post('/backup', async (req, reply) => {
      const chatId = req.device!.chatId
      if (!chatId || !deps.sendBackup) return reply.code(409).send({ error: 'not_linked' })
      const items = listForDevice(deps.db, req.device!.id).filter((s) => !s.deleted)
      const json = JSON.stringify({ version: 1, exported_at: new Date().toISOString(), subscriptions: items }, null, 2)
      await deps.sendBackup(chatId, json)
      return { ok: true, count: items.length }
    })
  }
}
