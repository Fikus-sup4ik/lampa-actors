import type { Sender } from './sender.js'
import type { FastifyBaseLogger } from 'fastify'
import type { DB } from '../db/client.js'
import type { Config } from '../config.js'

export interface JobDeps {
  db: DB
  config: Config
  sender: Sender
  log: FastifyBaseLogger
}

// Етап c: перевірка фільмографій і розсилка
export function startJobs(_deps: JobDeps) {
  return { stop() {} }
}
