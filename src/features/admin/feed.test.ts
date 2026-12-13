import { expect, test } from 'vitest'
import { mergeFeed, type FeedRow } from './feed'

const row = (id: string, createdAt: string, over: Partial<FeedRow> = {}): FeedRow =>
  ({
    id,
    hospital_id: 'h1',
    qr_id: 'q1',
    place_id: null,
    staff_id: null,
    rating: 2,
    language: 'uz',
    analysis: {},
    analysis_source: 'ai',
    status: 'new',
    counted: true,
    quarantined: false,
    quarantine_reason: null,
    created_at: createdAt,
    updated_at: createdAt,
    deleted_at: null,
    published_at: null,
    ...over,
  }) as FeedRow

const a = row('a', '2026-11-18T10:00:00Z')
const b = row('b', '2026-11-18T11:00:00Z')

test('INSERT prepends in created_at order and ignores duplicates', () => {
  expect(mergeFeed([a], { eventType: 'INSERT', new: b }).map((r) => r.id)).toEqual(['b', 'a'])
  expect(mergeFeed([b, a], { eventType: 'INSERT', new: b }).map((r) => r.id)).toEqual(['b', 'a'])
})

test('UPDATE replaces in place, and adds a row we have not seen', () => {
  const updated = row('a', '2026-11-18T10:00:00Z', { status: 'resolved' })
  expect(mergeFeed([b, a], { eventType: 'UPDATE', new: updated }).find((r) => r.id === 'a')?.status).toBe('resolved')
  expect(mergeFeed([a], { eventType: 'UPDATE', new: b }).map((r) => r.id)).toEqual(['b', 'a'])
})

test('DELETE removes the row, and a soft-deleted row (deleted_at set) disappears too', () => {
  expect(mergeFeed([b, a], { eventType: 'DELETE', old: { id: 'a' } }).map((r) => r.id)).toEqual(['b'])
  const softDeleted = row('a', '2026-11-18T10:00:00Z', { deleted_at: '2026-11-18T12:00:00Z' })
  expect(mergeFeed([b, a], { eventType: 'UPDATE', new: softDeleted }).map((r) => r.id)).toEqual(['b'])
})

test('the feed is capped at 200 rows, newest kept', () => {
  const many = Array.from({ length: 200 }, (_, i) => row(`r${i}`, new Date(Date.UTC(2026, 10, 1, 0, i)).toISOString()))
  const out = mergeFeed(many, { eventType: 'INSERT', new: row('newest', '2026-11-20T00:00:00Z') })
  expect(out).toHaveLength(200)
  expect(out[0]?.id).toBe('newest')
  expect(out.some((r) => r.id === 'r0')).toBe(false)
})

test('an UPDATE that omits big columns (Realtime drops unchanged TOAST values) keeps the old ones', () => {
  const withAnalysis = row('a', '2026-11-18T10:00:00Z', { analysis: { title: 'keep me' } as FeedRow['analysis'] })
  const partial = { ...row('a', '2026-11-18T10:00:00Z', { status: 'in_progress' }) } as Partial<FeedRow>
  delete partial.analysis
  const out = mergeFeed([withAnalysis], { eventType: 'UPDATE', new: partial as FeedRow })
  expect(out[0]?.status).toBe('in_progress')
  expect(out[0]?.analysis.title).toBe('keep me')
})
