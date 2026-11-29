// Dev-утиліта: імітує «/start <code>» від бота без Telegram.
// Використання: tsx src/dev/link-cli.ts <code> [chatId]
import { loadConfig } from '../config.js'
import { openDb } from '../db/client.js'
import { consumeLinkCode } from '../core/link.js'

const [code, chat = '1'] = process.argv.slice(2)
if (!code) {
  console.error('usage: link-cli <code> [chatId]')
  process.exit(2)
}
const config = loadConfig()
const { db, sqlite } = openDb(config.DATABASE_PATH)
console.log(consumeLinkCode(db, code, Number(chat), { tz: config.DEFAULT_TZ, lang: 'uk' }))
sqlite.close()
