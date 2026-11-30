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
  sleep?: (ms: number) => Promise<void>
  log?: (m: string) => void
}

export interface CheckResult { actors: number; sent: number; errors: number; listFound: boolean }

async function send(deps: CheckDeps, html: string, photo: string) {
  const sleep = deps.sleep || ((ms: number) => new Promise((r) => setTimeout(r, ms)))
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (photo) {
        try {
          await deps.tg.call('sendPhoto', { chat_id: deps.chatId, photo, caption: html, parse_mode: 'HTML' })
          break
        } catch (e) {
          // постер не прийнято — текстом
          if ((e as { retryAfter?: number }).retryAfter) throw e
          photo = ''
        }
      }
      await deps.tg.call('sendMessage', { chat_id: deps.chatId, text: html, parse_mode: 'HTML', link_preview_options: { is_disabled: true } })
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
