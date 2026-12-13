import { expect, test } from 'vitest'
import { isCronAuthorised } from './cron-auth'

const req = (headers: Record<string, string>) => new Request('https://example.test/api/cron', { headers })

test('accepts the Vercel Cron bearer token and the manual header', () => {
  expect(isCronAuthorised(req({ authorization: 'Bearer s3cret' }), 's3cret')).toBe(true)
  expect(isCronAuthorised(req({ 'x-cron-secret': 's3cret' }), 's3cret')).toBe(true)
})

test('rejects a wrong, missing or differently sized secret', () => {
  expect(isCronAuthorised(req({ authorization: 'Bearer nope' }), 's3cret')).toBe(false)
  expect(isCronAuthorised(req({ authorization: 'Bearer s3cret-and-more' }), 's3cret')).toBe(false)
  expect(isCronAuthorised(req({}), 's3cret')).toBe(false)
})

test('nothing is authorised when no secret is configured', () => {
  expect(isCronAuthorised(req({ authorization: 'Bearer ' }), '')).toBe(false)
  expect(isCronAuthorised(req({ authorization: 'Bearer anything' }), undefined)).toBe(false)
})
