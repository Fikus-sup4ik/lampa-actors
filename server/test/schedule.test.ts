import { describe, it, expect } from 'vitest'
import { inQuietHours, parseQuiet, localParts, isValidTz } from '../src/core/quiet.js'
import { decide, buildDigest, type DeliveryPrefs } from '../src/core/schedule.js'

// Київ: UTC+2 взимку
const kyiv = (iso: string) => Date.parse(iso + '+02:00')
const base: DeliveryPrefs = { tz: 'Europe/Kyiv', quietFrom: null, quietTo: null, digest: false, lastDigestAt: null }

describe('parseQuiet', () => {
  it('parses ranges and off', () => {
    expect(parseQuiet('23-08')).toEqual({ from: 23, to: 8 })
    expect(parseQuiet(' 1 - 7 ')).toEqual({ from: 1, to: 7 })
    expect(parseQuiet('22:00-07:00')).toEqual({ from: 22, to: 7 })
    expect(parseQuiet('23–08')).toEqual({ from: 23, to: 8 })
    expect(parseQuiet('off')).toBe('off')
    expect(parseQuiet('25-08')).toBeNull()
    expect(parseQuiet('8-8')).toBeNull()
    expect(parseQuiet('abc')).toBeNull()
  })
})

describe('inQuietHours', () => {
  it('handles ranges across midnight', () => {
    expect(inQuietHours(23, 23, 8)).toBe(true)
    expect(inQuietHours(0, 23, 8)).toBe(true)
    expect(inQuietHours(7, 23, 8)).toBe(true)
    expect(inQuietHours(8, 23, 8)).toBe(false) // кінець не включно
    expect(inQuietHours(22, 23, 8)).toBe(false)
    expect(inQuietHours(12, 23, 8)).toBe(false)
  })
  it('handles same-day ranges and disabled', () => {
    expect(inQuietHours(13, 13, 15)).toBe(true)
    expect(inQuietHours(15, 13, 15)).toBe(false)
    expect(inQuietHours(3, null, null)).toBe(false)
  })
})

describe('localParts / tz', () => {
  it('converts to local time including DST', () => {
    expect(localParts(Date.parse('2026-11-29T21:30:00Z'), 'Europe/Kyiv')).toMatchObject({ date: '2026-11-29', hour: 23, md: '11-29' })
    expect(localParts(Date.parse('2026-07-01T21:30:00Z'), 'Europe/Kyiv')).toMatchObject({ date: '2026-07-02', hour: 0 }) // UTC+3 влітку
    expect(localParts(Date.parse('2026-11-29T21:30:00Z'), 'America/New_York').hour).toBe(16)
  })
  it('validates time zones', () => {
    expect(isValidTz('Europe/Kyiv')).toBe(true)
    expect(isValidTz('Mars/Olympus')).toBe(false)
  })
})

describe('decide: quiet hours', () => {
  const prefs = { ...base, quietFrom: 23, quietTo: 8 }
  it('waits during quiet hours in user tz, sends outside', () => {
    expect(decide(kyiv('2026-11-29T23:30:00'), prefs, 10)).toBe('wait')
    expect(decide(kyiv('2026-11-30T03:00:00'), prefs, 10)).toBe('wait')
    expect(decide(kyiv('2026-11-30T07:59:00'), prefs, 10)).toBe('wait')
    expect(decide(kyiv('2026-11-30T08:00:00'), prefs, 10)).toBe('send_each')
    expect(decide(kyiv('2026-11-29T22:59:00'), prefs, 10)).toBe('send_each')
  })
  it('uses the user tz, not server tz', () => {
    // 23:30 у Нью-Йорку = 06:30 у Києві
    const ny = { ...prefs, tz: 'America/New_York' }
    const t = Date.parse('2026-11-30T04:30:00Z')
    expect(decide(t, ny, 10)).toBe('wait')
    expect(decide(t, { ...prefs, quietFrom: 1, quietTo: 5 }, 10)).toBe('send_each')
  })
})

describe('decide: digest', () => {
  const prefs = { ...base, digest: true }
  it('waits until digest hour', () => {
    expect(decide(kyiv('2026-11-29T09:59:00'), prefs, 10)).toBe('wait')
    expect(decide(kyiv('2026-11-29T10:00:00'), prefs, 10)).toBe('send_digest')
    expect(decide(kyiv('2026-11-29T18:00:00'), prefs, 10)).toBe('send_digest') // пропущений слот — надіслати пізніше в той же день
  })
  it('sends once per local day', () => {
    const sentToday = { ...prefs, lastDigestAt: kyiv('2026-11-29T10:00:30') }
    expect(decide(kyiv('2026-11-29T15:00:00'), sentToday, 10)).toBe('wait')
    expect(decide(kyiv('2026-11-30T09:00:00'), sentToday, 10)).toBe('wait')
    expect(decide(kyiv('2026-11-30T10:00:00'), sentToday, 10)).toBe('send_digest')
  })
  it('day boundary is local, not UTC', () => {
    // надіслано 29.11 о 23:30 Києва (= 21:30 UTC того ж дня); 30.11 о 10:00 Києва — новий день
    const late = { ...prefs, lastDigestAt: kyiv('2026-11-29T23:30:00') }
    expect(decide(kyiv('2026-11-30T10:00:00'), late, 10)).toBe('send_digest')
  })
  it('quiet hours override digest hour', () => {
    const p = { ...prefs, quietFrom: 9, quietTo: 12 }
    expect(decide(kyiv('2026-11-29T10:00:00'), p, 10)).toBe('wait')
    expect(decide(kyiv('2026-11-29T12:00:00'), p, 10)).toBe('send_digest')
  })
})

describe('buildDigest', () => {
  it('groups by actor keeping order', () => {
    const parts = buildDigest('TITLE', [
      { personId: 1, personName: 'Keanu', line: 'A' },
      { personId: 2, personName: 'Carrie', line: 'B' },
      { personId: 1, personName: 'Keanu', line: 'C' },
    ])
    expect(parts).toEqual(['TITLE\n\n<b>Keanu</b>\n• A\n• C\n\n<b>Carrie</b>\n• B'])
  })
  it('splits into messages under the limit', () => {
    const items = Array.from({ length: 60 }, (_, i) => ({ personId: i, personName: 'Actor ' + i, line: 'x'.repeat(100) }))
    const parts = buildDigest('T', items, 1000)
    expect(parts.length).toBeGreaterThan(5)
    expect(parts.every((p) => p.length <= 1000)).toBe(true)
    expect(parts.join('\n').match(/<b>Actor/g)).toHaveLength(60)
  })
  it('splits a single huge actor block by lines', () => {
    const items = Array.from({ length: 50 }, () => ({ personId: 1, personName: 'A', line: 'y'.repeat(80) }))
    const parts = buildDigest('T', items, 500)
    expect(parts.every((p) => p.length <= 500)).toBe(true)
    expect(parts.join('\n').match(/y{80}/g)).toHaveLength(50)
  })
})
