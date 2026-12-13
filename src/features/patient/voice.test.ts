import { expect, test } from 'vitest'
import { MAX_VOICE_MS, formatTimer, pickRecorderMime } from './voice'

test('pickRecorderMime prefers webm/opus and falls back to mp4 for Safari', () => {
  expect(pickRecorderMime(() => true)).toBe('audio/webm;codecs=opus')
  expect(pickRecorderMime((t) => t === 'audio/mp4')).toBe('audio/mp4')
  expect(pickRecorderMime(() => false)).toBeUndefined()
})

test('formatTimer renders m:ss', () => {
  expect(formatTimer(0)).toBe('0:00')
  expect(formatTimer(7_400)).toBe('0:07')
  expect(formatTimer(35_000)).toBe('0:35')
  expect(formatTimer(65_000)).toBe('1:05')
  expect(formatTimer(-5)).toBe('0:00')
})

test('the recording limit is 35 seconds', () => {
  expect(MAX_VOICE_MS).toBe(35_000)
})

test('rmsLevel is 0 for silence and grows with loudness', async () => {
  const { rmsLevel } = await import('./voice')
  const silence = new Uint8Array(256).fill(128)
  const quiet = Uint8Array.from({ length: 256 }, (_, i) => 128 + (i % 2 ? 4 : -4))
  const loud = Uint8Array.from({ length: 256 }, (_, i) => (i % 2 ? 250 : 6))
  expect(rmsLevel(silence)).toBe(0)
  expect(rmsLevel(quiet)).toBeGreaterThan(0)
  expect(rmsLevel(loud)).toBeGreaterThan(rmsLevel(quiet))
  expect(rmsLevel(loud)).toBeLessThanOrEqual(1)
  expect(rmsLevel([])).toBe(0)
})

test('pushLevel keeps a fixed-size window, newest last', async () => {
  const { pushLevel } = await import('./voice')
  expect(pushLevel([0.1, 0.2], 0.3, 3)).toEqual([0.1, 0.2, 0.3])
  expect(pushLevel([0.1, 0.2, 0.3], 0.4, 3)).toEqual([0.2, 0.3, 0.4])
})
