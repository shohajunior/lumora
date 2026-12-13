import { expect, test } from 'vitest'
import { deptStatsOf, deptTone, doctorStatsOf, groupQuarantine, overviewOf, topProblems, type StatRow } from './stats'

const now = new Date('2026-11-18T12:00:00Z').getTime()
const ago = (days: number) => new Date(now - days * 86400_000).toISOString()

let n = 0
const row = (p: Partial<StatRow>): StatRow => ({
  id: `r${n++}`,
  rating: 3,
  status: 'new',
  staff_id: null,
  place_id: 'p1',
  created_at: ago(1),
  counted: true,
  quarantined: false,
  quarantine_reason: null,
  urgency: 'low',
  category: 'waiting',
  credibility: 70,
  ...p,
})

test('overview splits statuses, counts open critical and compares with the previous 30 days', () => {
  const rows = [
    row({ rating: 5, status: 'resolved' }),
    row({ rating: 1, status: 'new', urgency: 'critical', created_at: ago(1) }),
    row({ rating: 3, status: 'in_progress' }),
    row({ rating: 2, quarantined: true, counted: false, quarantine_reason: 'rejected' }),
    row({ rating: 2, quarantined: true, counted: false, quarantine_reason: 'burst_volume' }),
    row({ rating: 4, created_at: ago(40) }),
  ]
  const o = overviewOf(rows, [], now)
  expect(o.total30).toBe(3)
  expect(o.totalPrev30).toBe(1)
  expect(o.split).toEqual({ resolved: 1, in_progress: 1, new: 1, rejected: 1 })
  expect(o.openCritical).toBe(1)
  expect(o.avg).toBe(3)
  expect(o.days30).toHaveLength(30)
})

test('average response time uses the first reply', () => {
  const r = row({ created_at: ago(2) })
  const replies = [
    { feedback_id: r.id, created_at: new Date(new Date(r.created_at).getTime() + 3 * 3600_000).toISOString() },
    { feedback_id: r.id, created_at: new Date(new Date(r.created_at).getTime() + 9 * 3600_000).toISOString() },
  ]
  expect(overviewOf([r], replies, now).avgResponseHours).toBe(3)
  expect(overviewOf([r], [], now).avgResponseHours).toBeNull()
})

test('doctor rating needs five counted reviews and has a trend against the previous window', () => {
  const mine = (rating: number, days: number) => row({ staff_id: 's1', rating, created_at: ago(days) })
  const few = doctorStatsOf([mine(5, 1), mine(4, 2)], 's1', now)
  expect(few.rating).toBeNull()
  const rows = [mine(2, 1), mine(2, 2), mine(3, 3), mine(4, 4), mine(5, 5), mine(5, 40), mine(5, 41), mine(5, 42)]
  const d = doctorStatsOf(rows, 's1', now)
  expect(d.rating).toBe(3.2)
  expect(d.trend).toBe(-1.8)
  expect(d.complaints).toBe(2)
  expect(d.distribution).toEqual([0, 2, 1, 1, 1])
})

test('quarantined reviews never count towards a doctor rating', () => {
  const rows = Array.from({ length: 6 }, () => row({ staff_id: 's1', rating: 1, quarantined: true, counted: false, quarantine_reason: 'burst_volume' }))
  expect(doctorStatsOf(rows, 's1', now).reviews).toBe(0)
})

test('department tone: open critical beats rating', () => {
  const dept = (r: StatRow) => (r.place_id === 'p1' ? 'd1' : 'd2')
  const rows = [row({ rating: 5, place_id: 'p2' }), row({ rating: 1, urgency: 'critical', place_id: 'p1' })]
  const stats = deptStatsOf(rows, dept, ['d1', 'd2'], now)
  expect(deptTone(stats[0]!)).toBe('critical')
  expect(deptTone(stats[1]!)).toBe('positive')
})

test('top problems rank categories of low-rated reviews with the previous count', () => {
  const dept = () => 'd1'
  const rows = [
    row({ rating: 1, category: 'waiting' }),
    row({ rating: 2, category: 'waiting' }),
    row({ rating: 2, category: 'food' }),
    row({ rating: 2, category: 'waiting', created_at: ago(40) }),
    row({ rating: 5, category: 'cleanliness' }),
  ]
  const p = topProblems(rows, dept, now)
  expect(p[0]).toMatchObject({ category: 'waiting', count: 2, prevCount: 1, departments: ['d1'] })
  expect(p.map((x) => x.category)).not.toContain('cleanliness')
})

test('quarantine groups bursts by place and reason and keeps other rows single', () => {
  const base = { rating: 1, place_id: 'p1', staff_id: null }
  const groups = groupQuarantine([
    { id: 'a', created_at: '2026-11-17T18:03:00Z', quarantine_reason: 'burst_volume', ...base },
    { id: 'b', created_at: '2026-11-17T18:02:00Z', quarantine_reason: 'burst_volume', ...base },
    { id: 'c', created_at: '2026-11-17T11:00:00Z', quarantine_reason: 'rejected', ...base },
  ])
  expect(groups).toHaveLength(2)
  expect(groups[0]?.kind).toBe('burst')
  expect(groups[0]?.rows.map((r) => r.id)).toEqual(['b', 'a'])
  expect(groups[1]?.kind).toBe('single')
})
