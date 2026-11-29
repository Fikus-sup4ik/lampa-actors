import type { FastifyInstance } from 'fastify'
import { and, desc, eq, inArray, lt } from 'drizzle-orm'
import { z } from 'zod'
import type { AppDeps } from '../app.js'
import { personCredits, persons, subscriptions } from '../../db/schema.js'

// Стрічка «Нове від моїх акторів»: роботи, що з'явилися після першого знімка
export function feedRoutes(deps: AppDeps) {
  return async function (app: FastifyInstance) {
    app.get('/feed', { preHandler: app.requireDevice }, async (req, reply) => {
      const q = z.object({
        limit: z.coerce.number().int().min(1).max(100).default(40),
        before: z.coerce.number().optional(),
      }).safeParse(req.query)
      if (!q.success) return reply.code(400).send({ error: 'bad_request' })

      const ids = deps.db.select({ id: subscriptions.personId }).from(subscriptions)
        .where(and(eq(subscriptions.deviceId, req.device!.id), eq(subscriptions.deleted, false))).all().map((r) => r.id)
      if (!ids.length) return { items: [] }

      const conds = [inArray(personCredits.personId, ids), eq(personCredits.initial, false)]
      if (q.data.before) conds.push(lt(personCredits.firstSeenAt, q.data.before))

      const rows = deps.db.select({ c: personCredits, p: persons }).from(personCredits)
        .innerJoin(persons, eq(persons.id, personCredits.personId))
        .where(and(...conds))
        .orderBy(desc(personCredits.firstSeenAt))
        .limit(q.data.limit)
        .all()

      return {
        items: rows.map(({ c, p }) => ({
          person_id: p.id,
          person_name: p.name,
          kind: c.releasedAt ? 'release' : c.announcedAt ? 'announce' : 'new_work',
          first_seen_at: c.firstSeenAt,
          credit: {
            id: c.tmdbId,
            media_type: c.mediaType,
            title: c.title,
            original_title: c.originalTitle,
            release_date: c.releaseDate,
            character: c.character,
            order: c.castOrder,
            vote_average: c.voteAverage,
            poster_path: c.posterPath,
          },
        })),
      }
    })
  }
}
