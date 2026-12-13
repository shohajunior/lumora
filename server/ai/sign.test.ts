import { expect, test } from 'vitest'
import { fallbackAnalysis } from './schema'
import { hashMessages, isFresh, signAnalysis, verifyAnalysis, type SignedPayload } from './sign'

const payload: SignedPayload = {
  analysis: { ...fallbackAnalysis({ transcript: 'x', rating: 2, lang: 'uz', hadProfanity: false }), credibility: 60 },
  analysisSource: 'ai',
  rating: 2,
  messagesHash: 'mh1',
  qrId: 'q1',
  hospitalId: 'h1',
  placeId: 'p1',
  staffId: null,
  deviceHash: 'dev1',
  iat: 1000,
}

test('an untouched payload verifies', () => {
  expect(verifyAnalysis(payload, signAnalysis(payload, 'secret'), 'secret')).toBe(true)
})

test('changing any bound field breaks the signature', () => {
  const sig = signAnalysis(payload, 'secret')
  const variants: SignedPayload[] = [
    { ...payload, analysis: { ...payload.analysis, credibility: 100 } },
    { ...payload, analysisSource: 'fallback' },
    { ...payload, rating: 5 },
    { ...payload, messagesHash: 'mh2' },
    { ...payload, qrId: 'q2' },
    { ...payload, hospitalId: 'h2' },
    { ...payload, placeId: null },
    { ...payload, staffId: 's1' },
    { ...payload, deviceHash: 'dev2' },
    { ...payload, iat: 1001 },
  ]
  for (const v of variants) expect(verifyAnalysis(v, sig, 'secret'), JSON.stringify(v).slice(0, 60)).toBe(false)
})

test('wrong secret or garbage signature fails', () => {
  const sig = signAnalysis(payload, 'secret')
  expect(verifyAnalysis(payload, sig, 'other')).toBe(false)
  expect(verifyAnalysis(payload, 'not-a-signature', 'secret')).toBe(false)
})

test('key order does not change the signature', () => {
  const reordered = Object.fromEntries(Object.entries(payload).reverse()) as SignedPayload
  expect(signAnalysis(reordered, 'secret')).toBe(signAnalysis(payload, 'secret'))
})

test('hashMessages depends on role and content', () => {
  const a = hashMessages([{ role: 'patient', content: 'a' }])
  expect(hashMessages([{ role: 'patient', content: 'a' }])).toBe(a)
  expect(hashMessages([{ role: 'ai', content: 'a' }])).not.toBe(a)
  expect(hashMessages([{ role: 'patient', content: 'b' }])).not.toBe(a)
})

test('isFresh accepts a 30 minute window and rejects expired or future stamps', () => {
  expect(isFresh(1000, 1000)).toBe(true)
  expect(isFresh(1000, 2800)).toBe(true)
  expect(isFresh(1000, 2801)).toBe(false)
  expect(isFresh(1100, 1000)).toBe(false)
})

test('only the exact canonical lowercase hex signature verifies (no suffix, no uppercase)', () => {
  const sig = signAnalysis(payload, 'secret')
  expect(verifyAnalysis(payload, sig + 'zz', 'secret')).toBe(false)
  expect(verifyAnalysis(payload, sig + '00', 'secret')).toBe(false)
  expect(verifyAnalysis(payload, sig.toUpperCase(), 'secret')).toBe(false)
  expect(verifyAnalysis(payload, ` ${sig}`, 'secret')).toBe(false)
})
