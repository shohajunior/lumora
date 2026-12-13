import { expect, test } from 'vitest'
import { WINDOW_SECONDS, codeIsLive, demoCode, liveUrl, secondsLeft, windowOf } from './liveQr'

const start = 30_000 * 1_000_000 

test('a window lasts 30 seconds', () => {
  expect(WINDOW_SECONDS).toBe(30)
  expect(windowOf(start)).toBe(windowOf(start + 29_999))
  expect(windowOf(start + 30_000)).toBe(windowOf(start) + 1)
})

test('the countdown runs from 30 down to 1 and never shows 0', () => {
  expect(secondsLeft(start)).toBe(30)
  expect(secondsLeft(start + 1_000)).toBe(29)
  expect(secondsLeft(start + 29_999)).toBe(1)
  expect(secondsLeft(start + 30_000)).toBe(30)
})

test('the demo code is stable inside a window and differs between windows', () => {
  const w = windowOf(start)
  expect(demoCode(w)).toBe(demoCode(w))
  expect(demoCode(w)).not.toBe(demoCode(w + 1))
  const codes = new Set(Array.from({ length: 200 }, (_, i) => demoCode(w + i)))
  expect(codes.size).toBe(200)
  expect(demoCode(w)).toMatch(/^[0-9a-z]{7}$/)
})

test('a live code opens Charvak and stays valid into the next window', () => {
  const now = start + 5_000
  const url = liveUrl('https://sayro.pages.dev', windowOf(now))
  const code = new URL(url).searchParams.get('k') || ''
  expect(url.startsWith('https://sayro.pages.dev/q/charvak-lakeview?k=')).toBe(true)
  expect(codeIsLive(code, now)).toBe(true)
  expect(codeIsLive(code, now + 30_000)).toBe(true)
  expect(codeIsLive(code, now + 60_000)).toBe(false)
  expect(codeIsLive('nope', now)).toBe(false)
})
