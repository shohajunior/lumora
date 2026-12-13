import { expect, test } from 'vitest'
import { evaluateBurst, trigramSimilarity, type BurstRow } from './burst'

const now = new Date('2026-11-18T12:00:00Z')
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000)
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 3600_000)

let seq = 0

const gibberish = (n: number) => {
  let x = n * 2654435761 % 4294967296
  let out = ''
  for (let i = 0; i < 40; i++) {
    x = (x * 1103515245 + 12345) % 2147483648
    out += 'abcdefghijklmnopqrstuvwxyz '[x % 27]
  }
  return out
}
const row = (over: Partial<BurstRow> = {}): BurstRow => ({
  id: `r${++seq}`,
  rating: 1,
  ipHash: `ip${seq}`,
  transcript: gibberish(seq),
  createdAt: minutesAgo(5),
  quarantined: false,
  ...over,
})
const history = (count: number): BurstRow[] =>
  Array.from({ length: count }, (_, i) => row({ rating: 3, createdAt: daysAgo(1 + (i % 13)) }))
const ids = (r: ReturnType<typeof evaluateBurst>) => r.quarantine.map((q) => q.id).sort()

test('trigramSimilarity ignores case and punctuation and separates unrelated texts', () => {
  expect(trigramSimilarity('Hamshira kelmadi', 'hamshira kelmadi!')).toBeGreaterThanOrEqual(0.9)
  expect(trigramSimilarity('abc def', 'abc def')).toBe(1)
  expect(trigramSimilarity('Ovqat sovuq edi', 'Navbat juda uzun')).toBeLessThan(0.3)
  expect(trigramSimilarity('', '')).toBe(0)
})

test('six negative reviews in ten minutes with no history are quarantined as a volume burst', () => {
  const rows = Array.from({ length: 6 }, (_, i) => row({ createdAt: minutesAgo(1 + i * 1.5) }))
  const out = evaluateBurst(rows, now)
  expect(ids(out)).toEqual(rows.map((r) => r.id).sort())
  expect(out.quarantine.every((q) => q.reasons.includes('burst_volume'))).toBe(true)
})

test('two negative reviews in the window with a quiet history are left alone', () => {
  expect(evaluateBurst([...history(14), row(), row()], now).quarantine).toEqual([])
})

test('a busy ward (30 reviews a day) is not quarantined by honest traffic', () => {
  const busy = history(420)
  expect(evaluateBurst([...busy, ...Array.from({ length: 5 }, () => row())], now).quarantine).toEqual([])
})

test('four negative reviews from one network are quarantined even in a busy ward', () => {
  const sameNet = Array.from({ length: 4 }, () => row({ ipHash: 'wifi-1' }))
  const out = evaluateBurst([...history(420), ...sameNet], now)
  expect(ids(out)).toEqual(sameNet.map((r) => r.id).sort())
  expect(out.quarantine.every((q) => q.reasons.includes('burst_same_network'))).toBe(true)
})

test('three near-identical negative texts quarantine the whole negative group', () => {
  const similar = ['Doktor qoʻpol gapirdi', 'doktor qoʻpol gapirdi!!', 'Doktor qoʻpol gapirdi.'].map((t) => row({ transcript: t }))
  const others = [row(), row()]
  const out = evaluateBurst([...history(420), ...similar, ...others], now)
  expect(ids(out)).toEqual([...similar, ...others].map((r) => r.id).sort())
  expect(out.quarantine.every((q) => q.reasons.includes('burst_similar_text'))).toBe(true)
})

test('mixed polarity below the threshold, and neutral reviews, are never quarantined', () => {
  const rows = [row({ rating: 1 }), row({ rating: 2 }), row({ rating: 5 }), row({ rating: 4 }), row({ rating: 3 })]
  expect(evaluateBurst(rows, now).quarantine).toEqual([])
})

test('four positive reviews in fifteen minutes (a doctor asking friends) are quarantined', () => {
  const rows = Array.from({ length: 4 }, (_, i) => row({ rating: 5, createdAt: minutesAgo(2 + i * 4) }))
  const out = evaluateBurst(rows, now)
  expect(ids(out)).toEqual(rows.map((r) => r.id).sort())
  expect(out.quarantine.every((q) => q.reasons.includes('burst_volume'))).toBe(true)
})

test('rows that are already quarantined are not returned again but still count toward the group', () => {
  const rows = [
    row({ quarantined: true }),
    row({ quarantined: true }),
    row(),
    row(),
    row(),
  ]
  const out = evaluateBurst(rows, now)
  expect(out.quarantine).toHaveLength(3)
  expect(out.quarantine.every((q) => rows.find((r) => r.id === q.id)?.quarantined === false)).toBe(true)
})
