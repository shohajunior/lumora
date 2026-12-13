import { expect, test } from 'vitest'
import { ChatRequestSchema, aiQuestionCount, parseConfidencePrefix, shouldForceReady, transcriptOf } from './chat-rules'
import type { ChatMessage } from './ai/prompts'

const p = (content = 'x'): ChatMessage => ({ role: 'patient', content })
const a = (content = '?'): ChatMessage => ({ role: 'ai', content })

test('shouldForceReady after 2 AI questions or 6 patient messages', () => {
  expect(shouldForceReady([p(), a(), p()])).toBe(false)
  expect(shouldForceReady([p(), a(), p(), a(), p()])).toBe(true)
  expect(shouldForceReady([p(), p(), p(), p(), p(), p()])).toBe(true)
  expect(aiQuestionCount([p(), a(), p(), a()])).toBe(2)
})

test('ChatRequestSchema rejects oversize, ai-last and too-long conversations', () => {
  const ok = { rating: 3, messages: [p('salom')] }
  expect(ChatRequestSchema.safeParse(ok).success).toBe(true)
  expect(ChatRequestSchema.safeParse({ ...ok, messages: [p('x'.repeat(1501))] }).success).toBe(false)
  expect(ChatRequestSchema.safeParse({ ...ok, messages: [p(), a()] }).success).toBe(false)
  expect(ChatRequestSchema.safeParse({ ...ok, messages: Array.from({ length: 13 }, () => p()) }).success).toBe(false)
  expect(ChatRequestSchema.safeParse({ ...ok, rating: 6 }).success).toBe(false)
  expect(ChatRequestSchema.safeParse({ ...ok, messages: [] }).success).toBe(false)
})

test('transcriptOf keeps patient messages only, redacted and masked', () => {
  expect(transcriptOf([p('+998901234567 сука'), a('?')])).toBe('[telefon] ***')
  expect(transcriptOf([p('birinchi'), a('savol'), p('ikkinchi')])).toBe('birinchi\nikkinchi')
})

test('parseConfidencePrefix reads the confidence and the rest of the text', () => {
  expect(parseConfidencePrefix('[[C:85]] Rahmat')).toEqual({ state: 'parsed', confidence: 85, rest: 'Rahmat' })
  expect(parseConfidencePrefix('[[C:40]]\nQaysi palata?')).toEqual({ state: 'parsed', confidence: 40, rest: 'Qaysi palata?' })
  expect(parseConfidencePrefix('[[C:999]] x')).toEqual({ state: 'parsed', confidence: 100, rest: 'x' })
})

test('parseConfidencePrefix waits for a split prefix and passes plain text through', () => {
  expect(parseConfidencePrefix('')).toEqual({ state: 'pending' })
  expect(parseConfidencePrefix('[[')).toEqual({ state: 'pending' })
  expect(parseConfidencePrefix('[[C:8')).toEqual({ state: 'pending' })
  expect(parseConfidencePrefix('Qachon boʻldi?')).toEqual({ state: 'parsed', confidence: null, rest: 'Qachon boʻldi?' })
  expect(parseConfidencePrefix('<<READY>>')).toEqual({ state: 'parsed', confidence: null, rest: '<<READY>>' })
})
