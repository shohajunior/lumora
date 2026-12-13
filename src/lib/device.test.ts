import { afterEach, expect, test, vi } from 'vitest'
import { getDeviceId } from './device'

afterEach(() => vi.unstubAllGlobals())

const memoryStorage = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
}

test('creates a uuid once and returns the same value afterwards', () => {
  vi.stubGlobal('localStorage', memoryStorage())
  const first = getDeviceId()
  expect(first).toMatch(/^[0-9a-f-]{36}$/)
  expect(getDeviceId()).toBe(first)
})

test('still returns a uuid when storage throws', () => {
  vi.stubGlobal('localStorage', {
    getItem: () => {
      throw new Error('blocked')
    },
    setItem: () => {
      throw new Error('blocked')
    },
  })
  expect(getDeviceId()).toMatch(/^[0-9a-f-]{36}$/)
})
