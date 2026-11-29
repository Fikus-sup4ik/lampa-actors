// Підтвердження змін підписок з ТВ (чиста функція: повертає готові HTML-повідомлення)
import { tr } from './i18n.js'

export interface PersonRef { id: number; name: string }

const MAX_NAMES = 20

function esc(s: string) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function link(p: PersonRef) {
  return `<a href="https://www.themoviedb.org/person/${p.id}">${esc(p.name || '#' + p.id)}</a>`
}

function list(lang: string, people: PersonRef[]) {
  const lines = people.slice(0, MAX_NAMES).map((p) => '• ' + link(p))
  if (people.length > MAX_NAMES) lines.push(tr(lang, 'subs_more', { n: people.length - MAX_NAMES }))
  return lines.join('\n')
}

export function formatSubsChange(lang: string, added: PersonRef[], removed: PersonRef[]): string[] {
  const out: string[] = []
  if (added.length === 1) out.push(tr(lang, 'subs_added_one', { name: esc(added[0].name) }))
  else if (added.length > 1) out.push(tr(lang, 'subs_added_many', { n: added.length, list: list(lang, added) }))
  if (removed.length === 1) out.push(tr(lang, 'subs_removed_one', { name: esc(removed[0].name) }))
  else if (removed.length > 1) out.push(tr(lang, 'subs_removed_many', { n: removed.length, list: list(lang, removed) }))
  return out
}
