import cron from 'node-cron'
import type { FastifyBaseLogger } from 'fastify'
import type { DB } from '../db/client.js'
import type { Config } from '../config.js'
import type { Sender } from './sender.js'
import { createSource } from '../sources/index.js'
import { runCheck } from './checkCredits.js'
import { runDispatch } from './dispatch.js'
import { runBirthdays } from './birthdays.js'

export interface JobDeps {
  db: DB
  config: Config
  sender: Sender
  log: FastifyBaseLogger
}

// Запускає задачу лише якщо попередній запуск уже завершився
function exclusive(name: string, log: FastifyBaseLogger, fn: () => Promise<unknown>) {
  let running = false
  return async () => {
    if (running) return
    running = true
    try {
      await fn()
    } catch (e) {
      log.error({ err: e }, `job ${name} failed`)
    } finally {
      running = false
    }
  }
}

export function startJobs({ db, config, sender, log }: JobDeps) {
  const source = createSource(db, config)
  log.info(`filmography source: ${source.name}`)
  const intervalMs = config.CHECK_INTERVAL_HOURS * 3_600_000
  const errLog = (m: string, e?: unknown) => log.warn({ err: e }, m)
  const checkOpts = { maxAgeDays: config.NEW_WORK_MAX_AGE_DAYS, creditsTtlMs: Math.floor(intervalMs / 2), lang: config.TMDB_LANG, log: errLog }

  // повна перевірка: актори, яких не перевіряли довше за інтервал (з невеликим запасом)
  const fullCheck = exclusive('check', log, async () => {
    const r = await runCheck(db, source, { ...checkOpts, staleBeforeMs: intervalMs - 5 * 60_000 })
    if (r.checked || r.errors) log.info(r, 'credits check done')
  })
  // перший знімок для нових підписок — часто і дешево
  const newCheck = exclusive('check-new', log, async () => {
    const r = await runCheck(db, source, { ...checkOpts, onlyNew: true })
    if (r.checked) log.info(r, 'initial snapshots taken')
  })
  const dispatch = exclusive('dispatch', log, async () => {
    const r = await runDispatch(db, sender, { digestHour: config.DIGEST_HOUR, log: errLog })
    if (r.sent) log.info(r, 'notifications sent')
  })
  const birthdays = exclusive('birthdays', log, async () => {
    const n = runBirthdays(db)
    if (n) log.info({ queued: n }, 'birthday notifications queued')
  })
  const housekeeping = exclusive('housekeeping', log, async () => source.api.purgeCache())

  const tasks = [
    cron.schedule('*/15 * * * *', fullCheck), // кожні 15 хв беремо «застарілих» — навантаження розмазане
    cron.schedule('*/2 * * * *', newCheck),
    cron.schedule('* * * * *', dispatch),
    cron.schedule('5 * * * *', birthdays),
    cron.schedule('17 4 * * *', housekeeping),
  ]
  setTimeout(() => void newCheck().then(fullCheck), 10_000)

  return {
    stop() {
      for (const t of tasks) t.stop()
    },
    runNow: { fullCheck, newCheck, dispatch, birthdays },
  }
}
