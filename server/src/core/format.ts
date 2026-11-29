// Тексти сповіщень (Telegram HTML)
import { tr } from '../bot/i18n.js'
import type { StoredCredit } from './diff.js'

export function esc(s: string) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function tmdbUrl(c: Pick<StoredCredit, 'mediaType' | 'tmdbId'>) {
  return `https://www.themoviedb.org/${c.mediaType}/${c.tmdbId}`
}

// шлях TMDB (/abc.jpg) або повний URL (Trakt)
export function posterUrl(path: string) {
  if (!path) return ''
  if (/^https?:\/\//.test(path)) return path
  return `https://image.tmdb.org/t/p/w500${path}`
}

// Назва: для англомовного чату — оригінальна (сервер тягне TMDB у TMDB_LANG)
export function titleFor(c: StoredCredit, lang: string) {
  return (lang === 'en' && c.originalTitle) || c.title || c.originalTitle
}

export function formatDate(date: string | null, lang: string) {
  if (!date) return tr(lang, 'date_tba')
  const [y, m, d] = date.split('-')
  return lang === 'en' ? `${y}-${m}-${d}` : `${d}.${m}.${y}`
}

export type Kind = 'new_work' | 'announce' | 'release'

export function formatCredit(kind: Kind, personName: string, c: StoredCredit, lang: string): string {
  const year = c.releaseDate ? ` (${c.releaseDate.slice(0, 4)})` : ''
  const lines = [
    `${tr(lang, `kind_${kind}`)} · <b>${esc(personName)}</b>`,
    '',
    `<b>${esc(titleFor(c, lang))}</b>${year}`,
  ]
  const meta = [tr(lang, c.mediaType === 'tv' ? 'type_tv' : 'type_movie')]
  if (c.voteAverage > 0) meta.push(`⭐ ${c.voteAverage.toFixed(1)}`)
  lines.push(meta.join(' · '))
  if (c.character) lines.push(`${tr(lang, 'role')}: ${esc(c.character)}`)
  if (kind !== 'new_work') lines.push(`${tr(lang, 'release_date')}: ${formatDate(c.releaseDate, lang)}`)
  lines.push(`<a href="${tmdbUrl(c)}">TMDB</a>`)
  return lines.join('\n')
}

// Короткий рядок для дайджесту
export function formatDigestLine(kind: Kind, c: StoredCredit, lang: string): string {
  const icon = kind === 'announce' ? '📢' : kind === 'release' ? '🍿' : '🎬'
  const year = c.releaseDate ? ` (${kind === 'new_work' ? c.releaseDate.slice(0, 4) : formatDate(c.releaseDate, lang)})` : ''
  const role = c.character ? ` — ${esc(c.character)}` : ''
  const vote = c.voteAverage > 0 ? ` ⭐${c.voteAverage.toFixed(1)}` : ''
  return `${icon} <a href="${tmdbUrl(c)}">${esc(titleFor(c, lang))}</a>${year}${role}${vote}`
}

export function formatBirthday(personName: string, birthday: string | null, year: number, lang: string, personId: number) {
  const age = birthday ? year - Number(birthday.slice(0, 4)) : 0
  const text = age > 0 && age < 130
    ? tr(lang, 'birthday_text', { name: `<b>${esc(personName)}</b>`, age })
    : tr(lang, 'birthday_text_noage', { name: `<b>${esc(personName)}</b>` })
  return `${tr(lang, 'kind_birthday')}\n\n${text}\n<a href="https://www.themoviedb.org/person/${personId}">TMDB</a>`
}
