import { expect, test } from 'vitest'
import { decisionPatch, isMissingAuditColumn, withoutAudit } from './moderation'

const NOW = new Date('2026-11-18T12:00:00Z')

test('approving counts the review and clears the quarantine', () => {
  expect(decisionPatch('restore', 'u1', NOW)).toEqual({
    quarantined: false,
    counted: true,
    quarantine_reason: 'restored',
    quarantine_decided_by: 'u1',
    quarantine_decided_at: '2026-11-18T12:00:00.000Z',
  })
})

test('rejecting keeps the review out of the rating and marks it rejected', () => {
  const p = decisionPatch('reject', 'u2', NOW)
  expect(p).toMatchObject({ quarantined: true, counted: false, quarantine_reason: 'rejected', quarantine_decided_by: 'u2' })
})

test('the fallback patch drops only the audit columns', () => {
  expect(withoutAudit(decisionPatch('reject', 'u2', NOW))).toEqual({ quarantined: true, counted: false, quarantine_reason: 'rejected' })
})

test('a missing audit column is told apart from other errors', () => {
  expect(isMissingAuditColumn({ code: '42703', message: 'column "quarantine_decided_by" does not exist' })).toBe(true)
  expect(isMissingAuditColumn({ code: 'PGRST204', message: "Could not find the 'quarantine_decided_at' column" })).toBe(true)
  expect(isMissingAuditColumn({ code: '23505', message: 'duplicate key' })).toBe(false)
  expect(isMissingAuditColumn(null)).toBe(false)
})
