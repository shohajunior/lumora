import { expect, test } from 'vitest'
import { notificationCount } from './notifications'

const now = Date.parse('2026-11-18T12:00:00Z')
const row = (p: Partial<Parameters<typeof notificationCount>[0][number]>) => ({ quarantined: false, quarantine_reason: null, status: 'new' as const, created_at: '2026-11-18T10:00:00Z', critical: false, ...p })

test('counts unread alerts, fresh new critical reviews and one entry for the quarantine queue', () => {
  const rows = [row({ critical: true }), row({ critical: true, created_at: '2026-11-16T10:00:00Z' }), row({ critical: true, status: 'resolved' as never }), row({ quarantined: true, quarantine_reason: 'burst_volume' }), row({ quarantined: true, quarantine_reason: 'burst_volume' })]
  expect(notificationCount(rows, [{ read_at: null }, { read_at: '2026-11-18T09:00:00Z' }], now)).toBe(3)
})

test('nothing pending gives zero and a rejected-only queue is not counted', () => {
  expect(notificationCount([row({}), row({ quarantined: true, quarantine_reason: 'rejected' })], [], now)).toBe(0)
})

test('critical reviews are capped at five', () => {
  expect(notificationCount(Array.from({ length: 9 }, () => row({ critical: true })), [], now)).toBe(5)
})
