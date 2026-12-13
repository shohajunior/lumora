import { expect, test } from 'vitest'
import { hashDevice, hashIp, signToken, verifyToken } from './crypto'

test('hashIp is stable within a UTC day and changes at midnight', () => {
  const a = hashIp('1.2.3.4', 's', new Date('2026-11-17T10:00:00Z'))
  expect(hashIp('1.2.3.4', 's', new Date('2026-11-17T23:59:59Z'))).toBe(a)
  expect(hashIp('1.2.3.4', 's', new Date('2026-11-18T00:00:00Z'))).not.toBe(a)
})

test('hashIp output is 64 hex chars and never contains the raw ip', () => {
  const h = hashIp('1.2.3.4', 's', new Date('2026-11-17T10:00:00Z'))
  expect(h).toMatch(/^[0-9a-f]{64}$/)
  expect(h).not.toContain('1.2.3.4')
})

test('hashDevice is stable per device and differs between devices', () => {
  expect(hashDevice('abc', 's')).toBe(hashDevice('abc', 's'))
  expect(hashDevice('abc', 's')).not.toBe(hashDevice('abd', 's'))
})

test('signToken/verifyToken round-trips the payload', () => {
  expect(verifyToken(signToken({ a: 1 }, 's'), 's')).toEqual({ a: 1 })
})

test('verifyToken rejects a wrong secret, a tampered payload and garbage', () => {
  const token = signToken({ a: 1 }, 's')
  expect(verifyToken(token, 't')).toBeNull()
  const [payload, sig] = token.split('.')
  const flipped = payload!.slice(0, -1) + (payload!.endsWith('A') ? 'B' : 'A')
  expect(verifyToken(`${flipped}.${sig}`, 's')).toBeNull()
  expect(verifyToken('garbage', 's')).toBeNull()
  expect(verifyToken('', 's')).toBeNull()
})

test('sha256Hex matches the known digest of "abc"', async () => {
  const { sha256Hex } = await import('./crypto')
  expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
})
