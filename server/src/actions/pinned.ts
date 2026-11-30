// Закріплене повідомлення «📌 Мої актори» у чаті з ботом — це список підписок для GitHub Actions.
// Lampa (плагін) підтримує його актуальним; раннер читає через getChat().pinned_message.
// Ідентифікатори акторів беремо з посилань https://www.themoviedb.org/person/<id> (text_link).

export const PIN_MARKER = '#lampa_actors'

export interface PinnedActor { id: number; name: string }

interface Entity { type: string; offset: number; length: number; url?: string }
export interface PinnedMessage { text?: string; entities?: Entity[] }

const PERSON_RE = /themoviedb\.org\/person\/(\d+)/

export function parsePinned(msg: PinnedMessage | undefined | null): PinnedActor[] | null {
  if (!msg || !msg.text || msg.text.indexOf(PIN_MARKER) < 0) return null
  const out: PinnedActor[] = []
  const seen = new Set<number>()
  for (const e of msg.entities || []) {
    if (e.type !== 'text_link' || !e.url) continue
    const m = e.url.match(PERSON_RE)
    if (!m) continue
    const id = Number(m[1])
    if (seen.has(id)) continue
    seen.add(id)
    // offset/length — у UTF-16 одиницях, як і рядки JS
    out.push({ id, name: msg.text.substr(e.offset, e.length).trim() })
  }
  return out
}
