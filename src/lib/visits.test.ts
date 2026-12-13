import { beforeEach, expect, test } from 'vitest'
import { recentVisits, rememberVisit } from './visits'

const store = new Map<string, string>()
beforeEach(() => {
  store.clear()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
  })
})

const DAY = 86400_000

test('a visit is remembered for 7 days, newest first, without duplicates', () => {
  const now = 100 * DAY
  rememberVisit('demo-ward-214', 'Kardiologiya', now - 8 * DAY)
  rememberVisit('demo-lab', 'Laboratoriya', now - 2 * DAY)
  rememberVisit('demo-ward-214', 'Kardiologiya', now - DAY)
  expect(recentVisits(now).map((v) => v.token)).toEqual(['demo-ward-214', 'demo-lab'])
})

test('website targets are never remembered as visits', () => {
  rememberVisit('web:shifo-klinikasi:place:x', 'x', 1000)
  expect(recentVisits(2000)).toEqual([])
})
