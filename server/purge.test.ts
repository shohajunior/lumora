import { expect, test } from 'vitest'
import { purgeCutoffs } from './purge'

test('deleted reviews are kept 30 days and rate records 2 days', () => {
  const now = new Date('2026-12-01T00:00:00.000Z')
  expect(purgeCutoffs(now)).toEqual({ reviews: '2026-11-01T00:00:00.000Z', rateEvents: '2026-11-29T00:00:00.000Z' })
})
