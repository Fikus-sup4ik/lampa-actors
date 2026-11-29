// Рішення про доставку: тихі години та щоденний дайджест (чисті функції).
import { inQuietHours, localParts } from './quiet.js'

export interface DeliveryPrefs {
  tz: string
  quietFrom: number | null
  quietTo: number | null
  digest: boolean
  lastDigestAt: number | null
}

export type Decision = 'wait' | 'send_each' | 'send_digest'

/**
 * wait        — тихі години, або дайджест ще не настав / вже надісланий сьогодні
 * send_each   — надсилати кожне сповіщення окремо
 * send_digest — надіслати одним повідомленням усе накопичене
 *
 * Дайджест: раз на локальну добу, у першу хвилину з година >= digestHour,
 * яка не потрапляє в тихі години.
 */
export function decide(now: number, prefs: DeliveryPrefs, digestHour: number): Decision {
  const local = localParts(now, prefs.tz)
  if (inQuietHours(local.hour, prefs.quietFrom, prefs.quietTo)) return 'wait'
  if (!prefs.digest) return 'send_each'
  if (local.hour < digestHour) return 'wait'
  if (prefs.lastDigestAt != null && localParts(prefs.lastDigestAt, prefs.tz).date === local.date) return 'wait'
  return 'send_digest'
}

export interface DigestItem {
  personId: number
  personName: string
  line: string // уже відформатований рядок (HTML)
}

// Групування для дайджесту: за актором, порядок — як надійшли; розбиття на частини ≤ limit символів
export function buildDigest(title: string, items: DigestItem[], limit = 3900): string[] {
  const groups = new Map<number, { name: string; lines: string[] }>()
  for (const it of items) {
    const g = groups.get(it.personId) || { name: it.personName, lines: [] }
    g.lines.push(it.line)
    groups.set(it.personId, g)
  }
  const blocks: string[] = []
  for (const g of groups.values()) blocks.push(`<b>${g.name}</b>\n` + g.lines.map((l) => '• ' + l).join('\n'))

  const parts: string[] = []
  let cur = title
  for (const b of blocks) {
    const candidate = cur + '\n\n' + b
    if (candidate.length > limit && cur !== title) {
      parts.push(cur)
      cur = b
    } else if (candidate.length > limit) {
      // один дуже великий блок — ріжемо по рядках
      for (const line of b.split('\n')) {
        if ((cur + '\n' + line).length > limit) {
          parts.push(cur)
          cur = line
        } else cur += '\n' + line
      }
    } else cur = candidate
  }
  if (cur) parts.push(cur)
  return parts
}
