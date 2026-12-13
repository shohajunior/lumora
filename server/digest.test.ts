import { expect, test } from 'vitest'
import { buildDigests } from './digest'

test('groups reviews per doctor and counts by tone', () => {
  const out = buildDigests([
    { staffId: 'a', rating: 5, category: 'treatment' },
    { staffId: 'a', rating: 3, category: 'waiting' },
    { staffId: 'a', rating: 1, category: 'staff_attitude' },
    { staffId: 'b', rating: 4, category: 'food' },
  ])
  expect(out.get('a')).toEqual({ total: 3, positive: 1, neutral: 1, negative: 1, topCategory: 'staff_attitude' })
  expect(out.get('b')).toEqual({ total: 1, positive: 1, neutral: 0, negative: 0, topCategory: 'food' })
})

test('the top category is taken from negative reviews first', () => {
  const out = buildDigests([
    { staffId: 'a', rating: 5, category: 'treatment' },
    { staffId: 'a', rating: 5, category: 'treatment' },
    { staffId: 'a', rating: 2, category: 'waiting' },
  ])
  expect(out.get('a')?.topCategory).toBe('waiting')
})

test('no reviews, no digests; nothing in the payload can reveal when a review was written', () => {
  expect(buildDigests([]).size).toBe(0)
  const payload = buildDigests([{ staffId: 'a', rating: 2, category: 'food' }]).get('a')
  expect(Object.keys(payload ?? {}).sort()).toEqual(['negative', 'neutral', 'positive', 'topCategory', 'total'])
})
