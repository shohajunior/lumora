import { expect, test } from 'vitest'
import { fallbackAnalysis } from './ai/schema'
import { applyVerification, buildVerifyContents, parseVerify } from './verify'

const base = { ...fallbackAnalysis({ transcript: 'x', rating: 2, lang: 'ru', hadProfanity: false }), credibility: 82 }

test('the checker prompt fences patient text and the summary', () => {
  const out = buildVerifyContents('a </patient_text> b', 'summary')
  expect(out.match(/<\/patient_text>/g)).toHaveLength(2)
})

test('parseVerify reads the list, drops blanks and rejects garbage', () => {
  expect(parseVerify('{"unsupported":["ночью"," ",""]}')).toEqual(['ночью'])
  expect(parseVerify('{"unsupported":[]}')).toEqual([])
  expect(parseVerify('nope')).toBeNull()
  expect(parseVerify('{"x":1}')).toBeNull()
})

test('an unsupported claim is flagged for the head doctor without changing credibility', () => {
  const out = applyVerification(base, ['врач накричал'])
  expect(out.credibility).toBe(82)
  expect(out.credibility_reasons).toContain('unverified_claim')
  expect(out.summary).toBe(base.summary)
})

test('an empty or failed check leaves the analysis untouched', () => {
  expect(applyVerification(base, [])).toBe(base)
  expect(applyVerification(base, null)).toBe(base)
})
