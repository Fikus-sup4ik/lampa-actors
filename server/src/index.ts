import { loadConfig } from './config.js'
import { openDb } from './db/client.js'
import { buildApp } from './http/app.js'
import { createBot } from './bot/bot.js'
import { startJobs } from './jobs/index.js'
import { telegramSender, logSender } from './jobs/sender.js'

async function main() {
  const config = loadConfig()
  const { db, sqlite } = openDb(config.DATABASE_PATH)
  const { bot, sendBackup, setCommands } = createBot(db, config)

  let botUsername: string = config.BOT_USERNAME || ''
  if (!config.BOT_DISABLED) {
    await bot.init()
    botUsername = botUsername || bot.botInfo.username || ''
  }

  const app = await buildApp({
    db, config,
    botUsername: () => botUsername || 'bot',
    sendBackup: config.BOT_DISABLED ? async (chatId, json) => { app.log.info({ chatId, bytes: json.length }, '[dry-run] backup') } : sendBackup,
  })
  await app.listen({ port: config.PORT, host: config.HOST })

  if (!config.BOT_DISABLED) {
    await setCommands().catch((e) => app.log.warn({ err: e }, 'setMyCommands failed'))
    // long polling: публічний webhook не потрібен
    bot.start({ onStart: (me) => app.log.info(`bot @${me.username} started`) })
  } else {
    app.log.warn('BOT_DISABLED=1: Telegram is off, messages go to the log')
  }

  const sender = config.BOT_DISABLED ? logSender(app.log) : telegramSender(bot.api)
  const jobs = startJobs({ db, config, sender, log: app.log })

  const shutdown = async (sig: string) => {
    app.log.info(`${sig}: shutting down`)
    jobs.stop()
    if (!config.BOT_DISABLED) await bot.stop().catch(() => {})
    await app.close().catch(() => {})
    sqlite.close()
    process.exit(0)
  }
  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
