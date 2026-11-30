// Одна перевірка для GitHub Actions: список акторів із закріпленого повідомлення →
// фільмографії (Trakt/TMDB) → сповіщення в Telegram. Стан між запусками — JSON (кеш Actions).
import { diffCredits, normalizeCredits, type StoredCredit } from '../core/diff.js'
import { formatBirthday, formatCredit, posterUrl, type Kind } from '../core/format.js'
import type { CreditSource } from '../sources/index.js'
import { parsePinned, type PinnedActor } from './pinned.js'

export interface PersonState {
  name: string
  credits: Record<string, StoredCredit>
  birthday?: string | null
  deathday?: string | null
  birthdayYear?: number // рік, за який уже привітали
}

export interface ActionsState {
  version: 1
  persons: Record<string, PersonState>
  lastRun?: number
  menuUrl?: string // остання встановлена кнопка меню
  profileVersion?: number // версія тексту опису бота, яку вже встановили
}

// Опис бота (показується до /start) і меню — для режиму без сервера
const PROFILE_VERSION = 1
const PROFILE = {
  description:
    '🎭 Сповіщення про нові ролі ваших акторів з Lampa.\n\n' +
    '• нові фільми й серіали з постером і рейтингом\n• анонси та день релізу\n• дні народження акторів\n\n' +
    'Натисніть кнопку «🎭 Мої актори» внизу — там ваші актори, анонси й нові роботи.\n' +
    'Підписки додаються в Lampa: Мої актори → підписатися.',
  short: 'Нові ролі ваших акторів з Lampa. Кнопка «🎭 Мої актори» — список, анонси, нові роботи.',
}

export function menuUrl(appUrl: string, appKey: string, ids: number[]): string {
  const sep = appUrl.indexOf('?') >= 0 ? '&' : '?'
  return `${appUrl}${sep}a=${ids.join(',')}&k=${encodeURIComponent(appKey)}`
}

export function emptyState(): ActionsState {
  return { version: 1, persons: {} }
}

export interface Telegram {
  call<T = unknown>(method: string, params: Record<string, unknown>): Promise<T>
}

export function telegramClient(token: string, fetchImpl: typeof fetch = fetch): Telegram {
  return {
    async call<T>(method: string, params: Record<string, unknown>): Promise<T> {
      const res = await fetchImpl(`https://api.telegram.org/bot${token}/${method}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(params),
      })
      const json = (await res.json()) as { ok: boolean; result?: T; description?: string; parameters?: { retry_after?: number } }
      if (!json.ok) {
        const err = new Error(`Telegram ${method}: ${json.description}`) as Error & { retryAfter?: number }
        err.retryAfter = json.parameters?.retry_after
        throw err
      }
      return json.result as T
    },
  }
}

export interface CheckDeps {
  tg: Telegram
  source: CreditSource
  chatId: string | number
  lang: string // 'uk' | 'en'
  sourceLang: string // мова перекладу назв (для Trakt), напр. 'uk-UA'
  maxAgeDays: number
  now: number
  appUrl?: string // міні-застосунок «Мої актори» (GitHub Pages)
  appKey?: string // Trakt Client ID для міні-застосунку
  sleep?: (ms: number) => Promise<void>
  log?: (m: string) => void
}

// Кнопка меню «🎭 Мої актори» + опис бота; старі команди сервера прибираємо
async function updateBotUi(state: ActionsState, actors: PinnedActor[], deps: CheckDeps) {
  if (state.profileVersion !== PROFILE_VERSION) {
    await deps.tg.call('setMyDescription', { description: PROFILE.description }).catch(() => {})
    await deps.tg.call('setMyShortDescription', { short_description: PROFILE.short }).catch(() => {})
    await deps.tg.call('deleteMyCommands', {}).catch(() => {})
    await deps.tg.call('deleteMyCommands', { language_code: 'en' }).catch(() => {})
    state.profileVersion = PROFILE_VERSION
  }
  if (!deps.appUrl || !deps.appKey) return
  const url = menuUrl(deps.appUrl, deps.appKey, actors.map((a) => a.id))
  if (state.menuUrl === url) return
  await deps.tg.call('setChatMenuButton', {
    chat_id: deps.chatId,
    menu_button: { type: 'web_app', text: '🎭 Мої актори', web_app: { url } },
  })
  state.menuUrl = url
}

export interface CheckResult { actors: number; sent: number; errors: number; listFound: boolean }

async function send(deps: CheckDeps, html: string, photo: string, chatId: string | number = deps.chatId) {
  const sleep = deps.sleep || ((ms: number) => new Promise((r) => setTimeout(r, ms)))
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (photo) {
        try {
          await deps.tg.call('sendPhoto', { chat_id: chatId, photo, caption: html, parse_mode: 'HTML' })
          break
        } catch (e) {
          // постер не прийнято — текстом
          if ((e as { retryAfter?: number }).retryAfter) throw e
          photo = ''
        }
      }
      await deps.tg.call('sendMessage', { chat_id: chatId, text: html, parse_mode: 'HTML', link_preview_options: { is_disabled: true } })
      break
    } catch (e) {
      const ra = (e as { retryAfter?: number }).retryAfter
      if (!ra || attempt === 2) throw e
      await sleep(ra * 1000)
    }
  }
  await sleep(1100) // ~1 повідомлення/с у чат
}

export async function runActionsCheck(state: ActionsState, deps: CheckDeps): Promise<CheckResult> {
  const res: CheckResult = { actors: 0, sent: 0, errors: 0, listFound: false }
  const chat = await deps.tg.call<{ pinned_message?: { text?: string; entities?: [] } }>('getChat', { chat_id: deps.chatId })
  const actors = parsePinned(chat.pinned_message)
  if (!actors) {
    deps.log?.('pinned actor list not found — nothing to check')
    return res
  }
  res.listFound = true
  res.actors = actors.length
  await updateBotUi(state, actors, deps).catch((e) => deps.log?.(`bot ui: ${(e as Error).message}`))

  // відписані актори — забуваємо (при новій підписці знімок буде мовчазним)
  const ids = new Set(actors.map((a) => String(a.id)))
  for (const id of Object.keys(state.persons)) if (!ids.has(id)) delete state.persons[id]

  const today = new Date(deps.now).toISOString().slice(0, 10)
  for (const a of actors) {
    try {
      res.sent += await checkActor(state, a, deps, today)
    } catch (e) {
      res.errors++
      deps.log?.(`actor ${a.id} failed: ${(e as Error).message}`)
    }
  }
  state.lastRun = deps.now
  return res
}

async function checkActor(state: ActionsState, a: PinnedActor, deps: CheckDeps, today: string): Promise<number> {
  const key = String(a.id)
  const prevState = state.persons[key]
  const next = normalizeCredits(await deps.source.credits(a.id, 0))
  const prev = prevState ? new Map(Object.entries(prevState.credits)) : null

  if (deps.source.localize && prev) {
    for (const c of next) {
      const old = prev.get(c.creditKey)
      if (old && old.title) c.title = old.title
    }
  }
  const { upserts, events } = diffCredits(prev, next, { today, now: deps.now, maxAgeDays: deps.maxAgeDays })
  if (deps.source.localize && events.length) await deps.source.localize(events.map((e) => e.credit), deps.sourceLang).catch(() => {})

  const ps: PersonState = prevState || { name: a.name, credits: {} }
  ps.name = a.name || ps.name
  for (const u of upserts) ps.credits[u.creditKey] = u
  state.persons[key] = ps

  let sent = 0
  for (const ev of events) {
    await send(deps, formatCredit(ev.kind as Kind, ps.name, ev.credit, deps.lang), posterUrl(ev.credit.posterPath))
    sent++
  }

  // день народження: дані актора оновлюємо раз на ~30 днів, вітаємо раз на рік
  if (ps.birthday === undefined || !prevState) {
    const info = await deps.source.person(a.id, 0).catch(() => null)
    if (info) {
      ps.birthday = info.birthday
      ps.deathday = info.deathday
    }
  }
  const year = Number(today.slice(0, 4))
  if (ps.birthday && !ps.deathday && ps.birthday.slice(5) === today.slice(5) && ps.birthdayYear !== year) {
    ps.birthdayYear = year
    await send(deps, formatBirthday(ps.name, ps.birthday, year, deps.lang, a.id), '')
    sent++
  }
  return sent
}

// ---------- режим Worker: усі користувачі бота ----------

export interface WorkerUser { chat_id: number; lang: string; actors: PinnedActor[] }

export interface MultiState extends ActionsState {
  bday?: Record<string, number> // `${chat}:${person}` → рік привітання
}

/**
 * Кожен актор перевіряється один раз, події надсилаються всім, хто на нього підписаний.
 * Актори без жодного підписника забуваються (нова підписка — знову мовчазний знімок).
 */
export async function runForUsers(state: MultiState, users: WorkerUser[], deps: CheckDeps): Promise<CheckResult & { users: number }> {
  const res = { actors: 0, sent: 0, errors: 0, listFound: true, users: users.length }
  const byPerson = new Map<number, { actor: PinnedActor; chats: WorkerUser[] }>()
  for (const u of users) for (const a of u.actors) {
    const e = byPerson.get(a.id) || { actor: a, chats: [] }
    e.chats.push(u)
    byPerson.set(a.id, e)
  }
  for (const id of Object.keys(state.persons)) if (!byPerson.has(Number(id))) delete state.persons[id]
  res.actors = byPerson.size
  state.bday = state.bday || {}

  const today = new Date(deps.now).toISOString().slice(0, 10)
  const year = Number(today.slice(0, 4))
  for (const { actor, chats } of byPerson.values()) {
    try {
      const key = String(actor.id)
      const prevState = state.persons[key]
      const next = normalizeCredits(await deps.source.credits(actor.id, 0))
      const prev = prevState ? new Map(Object.entries(prevState.credits)) : null
      if (deps.source.localize && prev) for (const c of next) { const o = prev.get(c.creditKey); if (o && o.title) c.title = o.title }
      const { upserts, events } = diffCredits(prev, next, { today, now: deps.now, maxAgeDays: deps.maxAgeDays })
      if (deps.source.localize && events.length) await deps.source.localize(events.map((e) => e.credit), deps.sourceLang).catch(() => {})
      const ps: PersonState = prevState || { name: actor.name, credits: {} }
      ps.name = actor.name || ps.name
      for (const u of upserts) ps.credits[u.creditKey] = u
      if (ps.birthday === undefined || !prevState) {
        const info = await deps.source.person(actor.id, 0).catch(() => null)
        if (info) { ps.birthday = info.birthday; ps.deathday = info.deathday }
      }
      state.persons[key] = ps

      for (const u of chats) {
        const lang = u.lang === 'en' ? 'en' : 'uk'
        for (const ev of events) {
          try {
            await send(deps, formatCredit(ev.kind as Kind, ps.name, ev.credit, lang), posterUrl(ev.credit.posterPath), u.chat_id)
            res.sent++
          } catch (e) { deps.log?.(`send to chat failed: ${(e as Error).message}`) }
        }
        const bk = `${u.chat_id}:${actor.id}`
        if (ps.birthday && !ps.deathday && ps.birthday.slice(5) === today.slice(5) && state.bday[bk] !== year) {
          state.bday[bk] = year
          await send(deps, formatBirthday(ps.name, ps.birthday, year, lang, actor.id), '', u.chat_id).catch(() => {})
          res.sent++
        }
      }
    } catch (e) {
      res.errors++
      deps.log?.(`actor ${actor.id} failed: ${(e as Error).message}`)
    }
  }
  state.lastRun = deps.now
  return res
}

// ---------- тестове сповіщення (ручний запуск з test=true) ----------

/**
 * Кожному користувачеві: справжнє сповіщення «нова робота» про останню роботу його першого актора
 * і зразок привітання з днем народження — з позначкою «🧪 Тест». Стан не змінюється.
 */
export async function sendTestNotifications(users: WorkerUser[], deps: CheckDeps): Promise<number> {
  let sent = 0
  const today = new Date(deps.now).toISOString().slice(0, 10)
  for (const u of users) {
    const actor = u.actors[0]
    if (!actor) continue
    const lang = u.lang === 'en' ? 'en' : 'uk'
    const tag = lang === 'en' ? '🧪 <b>Test notification</b>\n\n' : '🧪 <b>Тестове сповіщення</b> — так виглядатиме повідомлення про нову роль:\n\n'
    try {
      const credits = normalizeCredits(await deps.source.credits(actor.id, 0))
        .filter((c) => c.releaseDate && c.releaseDate <= today)
        .sort((a, b) => (a.releaseDate! < b.releaseDate! ? 1 : -1))
      const latest = credits[0]
      if (latest) {
        const stored = { ...latest, initial: false, firstSeenAt: deps.now, announcedAt: null, releasedAt: null }
        if (deps.source.localize) await deps.source.localize([stored], deps.sourceLang).catch(() => {})
        await send(deps, tag + formatCredit('new_work', actor.name, stored, lang), posterUrl(stored.posterPath), u.chat_id)
        sent++
      }
      const info = await deps.source.person(actor.id, 0).catch(() => null)
      const bdayTag = lang === 'en' ? '🧪 <b>Test</b> — birthday greeting example:\n\n' : '🧪 <b>Тест</b> — так виглядатиме привітання з днем народження:\n\n'
      await send(deps, bdayTag + formatBirthday(actor.name, info?.birthday || null, Number(today.slice(0, 4)), lang, actor.id), '', u.chat_id)
      sent++
    } catch (e) {
      deps.log?.(`test for chat failed: ${(e as Error).message}`)
    }
  }
  return sent
}
