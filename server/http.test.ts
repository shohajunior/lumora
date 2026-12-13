import { expect, test } from 'vitest'
import { z } from 'zod'
import { error, getClientIp, handle, HttpError, json, readJson } from './http'

const req = (headers: Record<string, string> = {}, body?: unknown) =>
  new Request('http://x.test/api', {
    method: body === undefined ? 'GET' : 'POST',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

test('getClientIp takes the first x-forwarded-for value', () => {
  expect(getClientIp(req({ 'x-forwarded-for': '1.2.3.4, 10.0.0.1' }))).toBe('1.2.3.4')
})

test('getClientIp falls back to x-real-ip, then 0.0.0.0', () => {
  expect(getClientIp(req({ 'x-real-ip': '5.6.7.8' }))).toBe('5.6.7.8')
  expect(getClientIp(req())).toBe('0.0.0.0')
})

test('error() sets status and a JSON error code', async () => {
  const res = error(429, 'rate_limited', 'slow down')
  expect(res.status).toBe(429)
  expect(await res.json()).toEqual({ error: { code: 'rate_limited', message: 'slow down' } })
})

test('json() defaults to 200 with a JSON content type', async () => {
  const res = json({ ok: true })
  expect(res.status).toBe(200)
  expect(res.headers.get('content-type')).toContain('application/json')
})

test('readJson returns parsed data and throws 400 on invalid input', async () => {
  const schema = z.object({ n: z.number() })
  await expect(readJson(req({}, { n: 1 }), schema)).resolves.toEqual({ n: 1 })
  await expect(readJson(req({}, { n: 'x' }), schema)).rejects.toMatchObject({ status: 400, code: 'bad_request' })
  const notJson = new Request('http://x.test', { method: 'POST', body: 'not json' })
  await expect(readJson(notJson, schema)).rejects.toMatchObject({ status: 400 })
})

test('handle maps HttpError to its status and anything else to 500', async () => {
  const notFound = handle(async () => {
    throw new HttpError(404, 'qr_not_found')
  })
  expect((await notFound(req())).status).toBe(404)

  const boom = handle(async () => {
    throw new Error('secret detail')
  })
  const res = await boom(req())
  expect(res.status).toBe(500)
  expect(JSON.stringify(await res.json())).not.toContain('secret detail')
})
