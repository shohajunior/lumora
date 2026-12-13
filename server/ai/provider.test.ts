import { expect, test } from 'vitest'
import { pickProviderName } from './provider'

test('AI_PROVIDER wins when it is valid', () => {
  expect(pickProviderName({ AI_PROVIDER: 'gemini', ANTHROPIC_API_KEY: 'k' })).toBe('gemini')
  expect(pickProviderName({ AI_PROVIDER: 'claude' })).toBe('claude')
})

test('without AI_PROVIDER, claude is used when its key exists, else gemini', () => {
  expect(pickProviderName({ ANTHROPIC_API_KEY: 'k', GEMINI_API_KEY: 'g' })).toBe('claude')
  expect(pickProviderName({ GEMINI_API_KEY: 'g' })).toBe('gemini')
})

test('an unknown AI_PROVIDER value is an error, not a silent default', () => {
  expect(() => pickProviderName({ AI_PROVIDER: 'gpt' })).toThrowError(/AI_PROVIDER/)
})
