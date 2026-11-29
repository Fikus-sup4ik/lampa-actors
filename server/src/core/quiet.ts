// Розбір і перевірка тихих годин / часового поясу (чисті функції)

export function parseQuiet(arg: string): { from: number; to: number } | 'off' | null {
  const s = arg.trim().toLowerCase()
  if (s === 'off' || s === 'вимк' || s === '0') return 'off'
  const m = s.match(/^(\d{1,2})(?::00)?\s*[-–]\s*(\d{1,2})(?::00)?$/)
  if (!m) return null
  const from = Number(m[1]), to = Number(m[2])
  if (from > 23 || to > 23 || from === to) return null
  return { from, to }
}

export function isValidTz(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

// Локальні дата/час у часовому поясі
export function localParts(ms: number, tz: string) {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  })
  const p: Record<string, string> = {}
  for (const x of f.formatToParts(new Date(ms))) p[x.type] = x.value
  const hour = Number(p.hour) % 24 // деякі рушії дають "24"
  return { date: `${p.year}-${p.month}-${p.day}`, hour, minute: Number(p.minute), md: `${p.month}-${p.day}`, year: Number(p.year) }
}

// Чи потрапляє година в тихий інтервал [from, to) з переходом через північ
export function inQuietHours(hour: number, from: number | null, to: number | null): boolean {
  if (from == null || to == null || from === to) return false
  return from < to ? hour >= from && hour < to : hour >= from || hour < to
}
