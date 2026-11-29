import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import type { AppDeps } from '../app.js'
import { deleteForDevice, listForDevice, mergeForDevice } from '../../core/subscriptions.js'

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
      const items = mergeForDevice(deps.db, req.device!.id, body.data.items)
      return { items, server_time: Date.now() }
    })

    app.delete('/subscriptions/:personId', async (req, reply) => {
      const p = z.object({ personId: z.coerce.number().int().positive() }).safeParse(req.params)
      if (!p.success) return reply.code(400).send({ error: 'bad_request' })
      deleteForDevice(deps.db, req.device!.id, p.data.personId)
      // 200 з тілом: jQuery з dataType=json вважає порожню відповідь помилкою
      return { ok: true }
    })
  }
}
