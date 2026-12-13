import { expect, test } from 'vitest'
import { aggregatePublic } from './public'

test('aggregatePublic averages ratings to one decimal and counts categories', () => {
  const out = aggregatePublic([
    { rating: 5, category: 'staff_attitude' },
    { rating: 4, category: 'staff_attitude' },
    { rating: 2, category: 'waiting' },
  ])
  expect(out).toEqual({ rating: 3.7, count: 3, categories: { staff_attitude: 2, waiting: 1 } })
})

test('with fewer than three reviews there is no public rating yet', () => {
  expect(aggregatePublic([{ rating: 5, category: 'food' }, { rating: 5, category: 'food' }])).toEqual({
    rating: null,
    count: 2,
    categories: { food: 2 },
  })
  expect(aggregatePublic([])).toEqual({ rating: null, count: 0, categories: {} })
})
