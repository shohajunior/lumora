import { expect, test } from 'vitest'
import { DEMO_HOSPITALS, buildHospital, makeRng } from '../scripts/demo-hospitals.mjs'
import { NEGATIVE, NEUTRAL, POSITIVE, TITLES, analysisOf } from '../scripts/demo-templates.mjs'
import { FeedbackAnalysisSchema } from './ai/schema'
import { aggregatePublic } from './public'

const NOW = Date.parse('2026-11-18T12:00:00Z')
const DAY = 24 * 3600_000
const counter = () => {
  let n = 0
  return () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`
}
const build = (spec = DEMO_HOSPITALS[0]!, seed = 1) => buildHospital(spec, makeRng(seed), counter(), NOW)

test('every review template has a title in all three languages', () => {
  for (const e of [...NEGATIVE, ...NEUTRAL, ...POSITIVE]) {
    const t = TITLES[e.title]
    expect(t, e.title).toBeDefined()
    expect(t!.uz.length).toBeGreaterThan(2)
    expect(t!.en.length).toBeGreaterThan(2)
  }
})

test('every template turns into an analysis the app schema accepts', () => {
  for (const e of [...NEGATIVE, ...NEUTRAL, ...POSITIVE]) {
    const parsed = FeedbackAnalysisSchema.safeParse(analysisOf(e))
    expect(parsed.success, e.title).toBe(true)
    expect(parsed.data?.title_translations?.ru).toBe(e.title)
  }
})

test('four extra hospitals with unique slugs, ids and QR tokens', () => {
  expect(DEMO_HOSPITALS).toHaveLength(4)
  const built = DEMO_HOSPITALS.map((h) => build(h))
  for (const pick of [(b: (typeof built)[number]) => b.hospital.slug, (b: (typeof built)[number]) => b.hospital.id, (b: (typeof built)[number]) => b.qr.token, (b: (typeof built)[number]) => b.place.id]) {
    expect(new Set(built.map(pick)).size).toBe(built.length)
  }
  for (const b of built) expect(b.hospital.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/)
})

test('the ids cannot collide with the Shifo klinikasi ids', () => {
  const taken = ['a1', 'b1', 'b6', 'c1', 'c3', 'e1', 'e9'].map((s) => `00000000-0000-4000-8000-0000000000${s}`)
  for (const h of DEMO_HOSPITALS) {
    const b = build(h)
    for (const id of [b.hospital.id, b.department.id, b.place.id, b.qr.id]) expect(taken).not.toContain(id)
  }
})

test('every generated review counts, is publishable and belongs to its hospital', () => {
  for (const h of DEMO_HOSPITALS) {
    const b = build(h)
    expect(b.feedback).toHaveLength(h.reviews)
    expect(b.messages).toHaveLength(h.reviews)
    for (const r of b.feedback) {
      expect(r.hospital_id).toBe(b.hospital.id)
      expect(r.qr_id).toBe(b.qr.id)
      expect(r.place_id).toBe(b.place.id)
      expect(r.counted).toBe(true)
      expect(r.quarantined).toBe(false)
      expect(r.rating).toBeGreaterThanOrEqual(1)
      expect(r.rating).toBeLessThanOrEqual(5)
      expect(r.device_id_hash.startsWith('demo-')).toBe(true)
      expect(FeedbackAnalysisSchema.safeParse(r.analysis).success).toBe(true)
      expect(r.analysis.category).not.toBe('informal_payment')
      expect(r.analysis.urgency).not.toBe('critical')
      expect(new Date(r.created_at).getTime()).toBeLessThan(NOW)
      if (r.published_at) expect(new Date(r.published_at).getTime()).toBe(new Date(r.created_at).getTime() + DAY)
    }
  }
})

test('the hospitals end up with different public ratings and review counts, so sorting shows something', () => {
  const stats = DEMO_HOSPITALS.map((h) => aggregatePublic(build(h).feedback.filter((r) => r.published_at).map((r) => ({ rating: r.rating, category: String(r.analysis.category) }))))
  for (const s of stats) {
    expect(s.rating).not.toBeNull()
    expect(s.rating!).toBeGreaterThan(1.5)
    expect(s.rating!).toBeLessThan(5)
  }
  expect(new Set(stats.map((s) => s.rating)).size).toBe(4)
  expect(stats[0]!.rating!).toBeGreaterThan(stats[1]!.rating!)
  expect(new Set(stats.map((s) => s.count)).size).toBeGreaterThan(2)
})

test('the same seed gives the same data', () => {
  const a = build(DEMO_HOSPITALS[1], 5).feedback.map((r) => [r.rating, r.created_at, r.transcript])
  const b = build(DEMO_HOSPITALS[1], 5).feedback.map((r) => [r.rating, r.created_at, r.transcript])
  expect(a).toEqual(b)
})
