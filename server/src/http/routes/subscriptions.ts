import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import type { AppDeps } from '../app.js'
import { deleteForDevice, listForDevice, mergeWithChanges } from '../../core/subscriptions.js'

const item = z.object({
  id: z.coerce.number().int().positive(),
  name: z.string().max(300).default(''),
  profile_path: z.string().max(300).nullable().default('').transform((v) => v || ''),
  favorite: z.boolean().default(false),
  rating: z.coerce.number().min(0).max(10).default(0),
  added: z.coerce.number().default(0),
  updated: z.coerce.number().default(0),
  deleted: z.boolean().default(false),
})

const putBody = z.object({ items: z.array(item).max(2000) })

export function subscriptionRoutes(deps: AppDeps) {
  return async function (app: FastifyInstance) {
    app.addHook('preHandler', app.requireDevice)

    app.get('/subscriptions', async (req) => ({
      items: listForDevice(deps.db, req.device!.id),
      server_time: Date.now(),
    }))

    app.put('/subscriptions', async (req, reply) => {
      const body = putBody.safeParse(req.body)
      if (!body.success) return reply.code(400).send({ error: 'bad_request', details: body.error.issues })
      const res = mergeWithChanges(deps.db, req.device!.id, body.data.items)
      // підтвердження в Telegram: «підписка на …» / «відписка від …» (не блокує відповідь)
      const chatId = req.device!.chatId
      if (chatId && deps.notifySubs && (res.added.length || res.removed.length)) {
        deps.notifySubs(chatId, res.added, res.removed).catch((e) => req.log.warn({ err: e }, 'notifySubs failed'))
      }
      return { items: res.items, server_time: Date.now() }
    })

    app.delete('/subscriptions/:personId', async (req, reply) => {
      const p = z.object({ personId: z.coerce.number().int().positive() }).safeParse(req.params)
      if (!p.success) return reply.code(400).send({ error: 'bad_request' })
      const before = listForDevice(deps.db, req.device!.id).find((x) => x.id === p.data.personId && !x.deleted)
      deleteForDevice(deps.db, req.device!.id, p.data.personId)
      const chatId = req.device!.chatId
      if (before && chatId && deps.notifySubs) {
        deps.notifySubs(chatId, [], [{ id: before.id, name: before.name }]).catch((e) => req.log.warn({ err: e }, 'notifySubs failed'))
      }
      // 200 з тілом: jQuery з dataType=json вважає порожню відповідь помилкою
      return { ok: true }
    })
  }
}
