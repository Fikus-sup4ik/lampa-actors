// Точка входу для GitHub Actions: npx tsx src/actions/main.ts
// Змінні: BOT_TOKEN, CHAT_ID, TRAKT_CLIENT_ID (або TMDB_API_KEY), STATE_FILE, LANG_CODE, TMDB_LANG
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { Tmdb } from '../tmdb/client.js'
import { TmdbSource, type CreditSource } from '../sources/index.js'
import { TraktSource } from '../sources/trakt.js'
import { emptyState, runActionsCheck, runForUsers, sendTestNotifications, telegramClient, type ActionsState, type WorkerUser } from './check.js'

function env(name: string, required = false) {
  const v = (process.env[name] || '').trim()
  if (required && !v) {
    console.error(`Missing ${name} (GitHub → Settings → Secrets and variables → Actions)`)
    process.exit(1)
  }
  return v
}

function pagesAppUrl() {
  const repo = env('GITHUB_REPOSITORY') // owner/name — задає GitHub Actions
  if (!repo.includes('/')) return ''
  const [owner, name] = repo.split('/')
  return `https://${owner.toLowerCase()}.github.io/${name}/app/`
}

async function main() {
  const token = env('BOT_TOKEN', true)
  // режим Worker (багато користувачів): WORKER_URL + INTERNAL_SECRET; інакше — один чат CHAT_ID
  const workerUrl = env('WORKER_URL').replace(/\/+$/, '')
  const internalSecret = env('INTERNAL_SECRET')
  const chatId = workerUrl ? '' : env('CHAT_ID', true)
  const stateFile = env('STATE_FILE') || 'state/actors-state.json'
  const lang = env('LANG_CODE') === 'en' ? 'en' : 'uk'
  const tmdbLang = env('TMDB_LANG') || (lang === 'en' ? 'en-US' : 'uk-UA')

  let source: CreditSource
  const tmdbKey = env('TMDB_API_KEY')
  const hasTmdb = tmdbKey.length >= 10 && !/^REPLACE/i.test(tmdbKey) // заглушку з .env.example ігноруємо
  if (hasTmdb) source = new TmdbSource(new Tmdb(null, { apiKey: tmdbKey, lang: tmdbLang, ratePer10s: 35 }))
  else if (env('TRAKT_CLIENT_ID')) source = new TraktSource(null, { clientId: env('TRAKT_CLIENT_ID'), ratePer10s: 15 })
  else {
    console.error('Set TRAKT_CLIENT_ID or TMDB_API_KEY secret')
    process.exit(1)
  }

  const state: ActionsState = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : emptyState()

  if (workerUrl) {
    const r = await fetch(workerUrl + '/internal/users', { headers: { authorization: 'Bearer ' + internalSecret } })
    if (!r.ok) {
      console.error('Worker /internal/users: HTTP ' + r.status)
      process.exit(1)
    }
    const { users } = (await r.json()) as { users: WorkerUser[] }
    if (env('TEST_NOTIFY') === 'true') {
      const n = await sendTestNotifications(users, {
        tg: telegramClient(token), source, chatId: '', lang, sourceLang: tmdbLang,
        maxAgeDays: 365, now: Date.now(), log: (m) => console.log(m),
      })
      console.log(`mode=test users=${users.length} sent=${n}`)
      return
    }
    const mr = await runForUsers(state, users, {
      tg: telegramClient(token), source, chatId: '', lang, sourceLang: tmdbLang,
      maxAgeDays: Number(env('NEW_WORK_MAX_AGE_DAYS') || 365), now: Date.now(), log: (m) => console.log(m),
    })
    mkdirSync(dirname(stateFile), { recursive: true })
    writeFileSync(stateFile, JSON.stringify(state))
    console.log(`mode=worker source=${source.name} users=${mr.users} actors=${mr.actors} sent=${mr.sent} errors=${mr.errors}`)
    return
  }

  const res = await runActionsCheck(state, {
    tg: telegramClient(token),
    source,
    chatId,
    lang,
    sourceLang: tmdbLang,
    maxAgeDays: Number(env('NEW_WORK_MAX_AGE_DAYS') || 365),
    now: Date.now(),
    // міні-застосунок на GitHub Pages: https://<owner>.github.io/<repo>/app/
    appUrl: env('APP_URL') || pagesAppUrl(),
    appKey: env('TRAKT_CLIENT_ID'),
    log: (m) => console.log(m),
  })
  mkdirSync(dirname(stateFile), { recursive: true })
  writeFileSync(stateFile, JSON.stringify(state))
  console.log(`source=${source.name} list=${res.listFound} actors=${res.actors} sent=${res.sent} errors=${res.errors}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
