import { expect, test } from 'vitest'
import { createSessionToken, readSession, type Session } from './session'

const base: Omit<Session, 'exp'> = {
  qrId: 'q1',
  hospitalId: 'h1',
  placeId: 'p1',
  staffId: null,
  deviceHash: 'd1',
  lang: 'uz',
}
const reqWith = (token?: string) =>
  new Request('http://x.test/api', { headers: token ? { 'x-medovoz-session': token } : {} })

test('a fresh session token is readable and expires after 30 minutes', () => {
  const token = createSessionToken(base, 's', 1000)
  expect(readSession(reqWith(token), 's', 1000)).toEqual({ ...base, exp: 2800 })
})

test('an expired token is rejected with 401 session_invalid', () => {
  const token = createSessionToken(base, 's', 1000)
  expect(() => readSession(reqWith(token), 's', 2801)).toThrowError(
    expect.objectContaining({ status: 401, code: 'session_invalid' }),
  )
})

test('a missing or forged token is rejected with 401', () => {
  expect(() => readSession(reqWith(), 's', 1000)).toThrowError(expect.objectContaining({ status: 401 }))
  const token = createSessionToken(base, 's', 1000)
  expect(() => readSession(reqWith(token), 'other', 1000)).toThrowError(expect.objectContaining({ status: 401 }))
})
