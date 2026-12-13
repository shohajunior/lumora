import { expect, test } from 'vitest'
import { getBaseEnv, getClaudeEnv, getGeminiEnv } from './env'

const base = {
  SUPABASE_URL: 'https://x.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'k',
  TURNSTILE_SECRET: 't',
  IP_SALT_SECRET: 'i',
  SESSION_SECRET: 's',
}

test('getBaseEnv returns the parsed values', () => {
  expect(getBaseEnv(base).SESSION_SECRET).toBe('s')
})

test('getBaseEnv names every missing variable in one error', () => {
  expect(() => getBaseEnv({ SUPABASE_URL: 'https://x.supabase.co' })).toThrowError(
    /SUPABASE_SERVICE_ROLE_KEY.*SESSION_SECRET|SESSION_SECRET.*SUPABASE_SERVICE_ROLE_KEY/s,
  )
})

test('getClaudeEnv needs a key and fills model defaults, treating empty strings as unset', () => {
  expect(() => getClaudeEnv({})).toThrowError(/ANTHROPIC_API_KEY/)
  expect(getClaudeEnv({ ANTHROPIC_API_KEY: 'k', ANTHROPIC_MODEL_FAST: '' })).toEqual({
    ANTHROPIC_API_KEY: 'k',
    ANTHROPIC_MODEL_FAST: 'claude-haiku-5-5',
    ANTHROPIC_MODEL_MAIN: 'claude-sonnet-5-5',
  })
  expect(getClaudeEnv({ ANTHROPIC_API_KEY: 'k', ANTHROPIC_MODEL_MAIN: 'claude-opus-5-5' }).ANTHROPIC_MODEL_MAIN).toBe('claude-opus-5-5')
})

test('getGeminiEnv needs a key and fills model defaults', () => {
  expect(() => getGeminiEnv({})).toThrowError(/GEMINI_API_KEY/)
  const env = getGeminiEnv({ GEMINI_API_KEY: 'g', GEMINI_MODEL_FAST: '', GEMINI_MODEL_MAIN: '' })
  expect(env.GEMINI_MODEL_FAST).toBe('gemini-3.5-flash-lite')
  expect(env.GEMINI_MODEL_MAIN).toBe('gemini-3.5-flash')
})
