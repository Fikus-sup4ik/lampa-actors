import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import type { AppDeps } from '../app.js'
import { createLinkCode, pollLinkStatus, unlinkDevice } from '../../core/link.js'
import { isUuid } from '../../core/ids.js'
import { RateLimiter } from '../ratelimit.js'

const codeBody = z.object({
  device_id: z.string().refine(isUuid, 'device_id must be UUID'),
  lang: z.string().max(10).optional(),
})

export function linkRoutes(deps: AppDeps) {
  const perIp = new RateLimiter(10, 60_000) // 10 кодів на хвилину з IP

  return async function (app: FastifyInstance) {
    app.post('/link/code', async (req, reply) => {
      if (!perIp.hit(req.ip)) return reply.code(429).send({ error: 'too_many_requests' })
      const body = codeBody.safeParse(req.body)
      if (!body.success) return reply.code(400).send({ error: 'bad_request', details: body.error.issues })
      const lang = body.data.lang?.split(/[-_]/)[0]
      const { code, pollSecret, expiresAt } = createLinkCode(deps.db, body.data.device_id, lang)
      const bot = deps.botUsername()
      return {
        code,
        poll_secret: pollSecret,
        expires_at: expiresAt,
        bot,
        deep_link: `https://t.me/${bot}?start=${code}`,
      }
    })

    app.get('/link/status', async (req, reply) => {
      const q = z.object({ code: z.string().min(4).max(64), secret: z.string().min(10).max(200) }).safeParse(req.query)
      if (!q.success) return reply.code(400).send({ error: 'bad_request' })
      const st = pollLinkStatus(deps.db, q.data.code, q.data.secret)
      if (st.status === 'invalid') return reply.code(404).send({ status: 'invalid' })
      if (st.status === 'linked') return { status: 'linked', token: st.token }
      return { status: st.status }
    })

    // Відв'язати цей пристрій (токен стає недійсним)
    app.post('/link/unlink', { preHandler: app.requireDevice }, async (req) => {
      unlinkDevice(deps.db, req.device!.id)
      return { ok: true }
    })
  }
}
