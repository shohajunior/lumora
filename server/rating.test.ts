import { expect, test } from 'vitest'
import { computeRating, countNegative30d, escalationsDue, type AlertKind } from './rating'

const now = new Date('2026-11-18T12:00:00Z')
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 3600_000)
const rev = (rating: number, credibility: number, days = 0) => ({ rating, credibility, createdAt: daysAgo(days) })

test('five 4-star reviews give 4.0; fewer than five give no rating but a count', () => {
  const five = Array.from({ length: 5 }, () => rev(4, 80))
  expect(computeRating(five, now)).toEqual({ rating: 4, countedTotal: 5 })
  expect(computeRating(five.slice(0, 4), now)).toEqual({ rating: null, countedTotal: 4 })
})

test('weights follow credibility and halve every 90 days', () => {
  const rows = [rev(1, 100, 0), rev(5, 100, 90), rev(5, 100, 0), rev(5, 100, 0), rev(5, 100, 0)]

  expect(computeRating(rows, now).rating).toBe(4.1)
})

test('a low-credibility review pulls the rating less than a confident one', () => {
  const confident = [rev(5, 100), rev(5, 100), rev(5, 100), rev(5, 100), rev(1, 100)]
  const doubtful = [rev(5, 100), rev(5, 100), rev(5, 100), rev(5, 100), rev(1, 60)]
  expect(computeRating(doubtful, now).rating!).toBeGreaterThan(computeRating(confident, now).rating!)
})

test('countNegative30d counts only 1-2 star reviews from the last 30 days', () => {
  const rows = [
    { rating: 2, createdAt: daysAgo(29) },
    { rating: 2, createdAt: daysAgo(31) },
    { rating: 3, createdAt: daysAgo(1) },
    { rating: 1, createdAt: daysAgo(0) },
  ]
  expect(countNegative30d(rows, now)).toBe(2)
})

test('escalationsDue fires chief at 5 and director at 15, never twice within 30 days', () => {
  const none = new Set<AlertKind>()
  const t = { chiefThreshold: 5, directorThreshold: 15 }
  expect(escalationsDue({ ...t, negative30d: 4, recentKinds: none })).toEqual([])
  expect(escalationsDue({ ...t, negative30d: 5, recentKinds: none })).toEqual([
    { toRole: 'chief', kind: 'negative_threshold_chief' },
  ])
  expect(escalationsDue({ ...t, negative30d: 15, recentKinds: new Set<AlertKind>(['negative_threshold_chief']) })).toEqual([
    { toRole: 'director', kind: 'negative_threshold_director' },
  ])
  expect(
    escalationsDue({ ...t, negative30d: 15, recentKinds: new Set<AlertKind>(['negative_threshold_chief', 'negative_threshold_director']) }),
  ).toEqual([])
  expect(escalationsDue({ ...t, negative30d: 15, recentKinds: none })).toHaveLength(2)
})
