// Налаштування профілю бота: команди, назва, опис, короткий опис і (за бажанням) аватар.
// Використання: npm run bot:setup -- [шлях/до/avatar.jpg]
import { readFileSync } from 'node:fs'
import { InputFile } from 'grammy'
import { loadConfig } from '../config.js'
import { openDb } from '../db/client.js'
import { createBot } from '../bot/bot.js'

async function main() {
  const config = loadConfig()
  const { db, sqlite } = openDb(':memory:')
  const { bot, setCommands } = createBot(db, config)
  const me = await bot.api.getMe()
  console.log(`bot: @${me.username} (${me.id})`)

  await setCommands()
  console.log('commands, name, description, short description: OK')

  const avatar = process.argv[2]
  if (avatar) {
    // Bot API: лише JPG, кожне завантаження — нове фото профілю
    await bot.api.setMyProfilePhoto({ type: 'static', photo: new InputFile(readFileSync(avatar), 'avatar.jpg') })
    console.log('profile photo: OK')
  }
  sqlite.close()
  void db
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
