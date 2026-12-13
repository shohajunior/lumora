import { expect, test } from 'vitest'
import { verifyTurnstile } from './turnstile'

const respond = (body: unknown, ok = true) => async () =>
  new Response(JSON.stringify(body), { status: ok ? 200 : 500 })

test('returns true only when Cloudflare says success', async () => {
  expect(await verifyTurnstile('tok', '1.2.3.4', 'sec', respond({ success: true }))).toBe(true)
  expect(await verifyTurnstile('tok', '1.2.3.4', 'sec', respond({ success: false }))).toBe(false)
})

test('returns false on HTTP errors and network failures', async () => {
  expect(await verifyTurnstile('tok', '1.2.3.4', 'sec', respond({}, false))).toBe(false)
  const boom = async () => {
    throw new Error('network')
  }
  expect(await verifyTurnstile('tok', '1.2.3.4', 'sec', boom)).toBe(false)
})

test('sends secret, response and remoteip as a form post', async () => {
  let seen: { url: string; body: string } | undefined
  await verifyTurnstile('tok', '1.2.3.4', 'sec', async (url, init) => {
    seen = { url: String(url), body: String(init?.body) }
    return new Response(JSON.stringify({ success: true }))
  })
  expect(seen?.url).toContain('challenges.cloudflare.com/turnstile/v0/siteverify')
  expect(seen?.body).toContain('secret=sec')
  expect(seen?.body).toContain('response=tok')
  expect(seen?.body).toContain('remoteip=1.2.3.4')
})
