import { expect, test } from 'vitest'
import { sortHospitals, telHref } from './hospitalSort'

const list = [
  { name: 'Alfa', rating: 4.8, count: 60 },
  { name: 'Beta', rating: 3.9, count: 120, pro: true },
  { name: 'Gamma', rating: null, count: 2 },
  { name: 'Delta', rating: 4.4, count: 40, pro: true },
]
const names = (l: typeof list) => l.map((h) => h.name)

test('recommended puts partners first, each group by rating', () => {
  expect(names(sortHospitals(list, 'recommended'))).toEqual(['Delta', 'Beta', 'Alfa', 'Gamma'])
})

test('explicit orders ignore the subscription', () => {
  expect(names(sortHospitals(list, 'rating'))).toEqual(['Alfa', 'Delta', 'Beta', 'Gamma'])
  expect(names(sortHospitals(list, 'reviews'))).toEqual(['Beta', 'Alfa', 'Delta', 'Gamma'])
  expect(names(sortHospitals(list, 'name'))).toEqual(['Alfa', 'Beta', 'Delta', 'Gamma'])
})

test('sorting does not change the original list', () => {
  const before = names(list)
  sortHospitals(list, 'recommended')
  expect(names(list)).toEqual(before)
})

test('tel link keeps only digits and plus', () => {
  expect(telHref('+998 (71) 200-00-00')).toBe('tel:+998712000000')
})
