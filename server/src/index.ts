import { loadConfig } from './config.js'
import { openDb } from './db/client.js'
import { buildApp } from './http/app.js'
import { createBot } from './bot/bot.js'
import { startJobs } from './jobs/index.js'
import { telegramSender, logSender, ChatGoneError } from './jobs/sender.js'
import { formatSubsChange } from './bot/subsMessage.js'
import { eq } from 'drizzle-orm'
import { tgUsers } from './db/schema.js'

async function main() {
  const config = loadConfig()
  const { db, sqlite } = openDb(config.DATABASE_PATH)
  const { bot, sendBackup, setCommands } = createBot(db, config)

  let botUsername: string = config.BOT_USERNAME || ''
  if (!config.BOT_DISABLED) {
    await bot.init()
    botUsername = botUsername || bot.botInfo.username || ''
  }

  // відправник повідомлень: Telegram або лог (BOT_DISABLED)
  let sender = telegramSender(bot.api)

  const app = await buildApp({
    db, config,
    botUsername: () => botUsername || 'bot',
    sendBackup: config.BOT_DISABLED ? async (chatId, json) => { app.log.info({ chatId, bytes: json.length }, '[dry-run] backup') } : sendBackup,
    // «Підписка: …» / «Відписка: …» одразу після дії на ТВ (без урахування тихих годин — це відповідь на дію)
    notifySubs: async (chatId, added, removed) => {
      const user = db.select().from(tgUsers).where(eq(tgUsers.chatId, chatId)).get()
      if (!user || user.blocked) return
      for (const html of formatSubsChange(user.lang, added, removed)) {
        try {
          await sender.text(chatId, html)
        } catch (e) {
          if (e instanceof ChatGoneError) db.update(tgUsers).set({ blocked: true }).where(eq(tgUsers.chatId, chatId)).run()
          throw e
        }
      }
    },
  })
  if (config.BOT_DISABLED) sender = logSender(app.log)
  await app.listen({ port: config.PORT, host: config.HOST })

  if (!config.BOT_DISABLED) {
    await setCommands().catch((e) => app.log.warn({ err: e }, 'setMyCommands failed'))
    // long polling: публічний webhook не потрібен
    bot.start({ onStart: (me) => app.log.info(`bot @${me.username} started`) })
  } else {
    app.log.warn('BOT_DISABLED=1: Telegram is off, messages go to the log')
  }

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
