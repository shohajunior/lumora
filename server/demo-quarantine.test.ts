import { expect, test } from 'vitest'
import { buildQuarantineRows } from '../scripts/demo-quarantine.mjs'
import { groupQuarantine } from '../src/features/admin/stats'
import { FeedbackAnalysisSchema } from './ai/schema'

const counter = () => {
  let n = 0
  return () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`
}
const { rows, messages } = buildQuarantineRows(Date.parse('2026-11-18T12:00:00Z'), counter())

test('every demo review is quarantined, uncounted, deletable by the demo reset and passes the app schema', () => {
  expect(rows).toHaveLength(6)
  expect(messages).toHaveLength(6)
  for (const r of rows) {
    expect(r.quarantined).toBe(true)
    expect(r.counted).toBe(false)
    expect(r.device_id_hash.startsWith('demo-quarantine-')).toBe(true)
    expect(FeedbackAnalysisSchema.safeParse(r.analysis).success).toBe(true)
  }
})

test('the moderator queue shows one burst of five and one single review', () => {
  const groups = groupQuarantine(
    rows.map((r) => ({ id: r.id, created_at: r.created_at as string, rating: r.rating as number, quarantine_reason: r.quarantine_reason as string, place_id: r.place_id as string, staff_id: null })),
  )
  expect(groups.map((g) => [g.kind, g.rows.length]).sort()).toEqual([['burst', 5], ['single', 1]])
})
