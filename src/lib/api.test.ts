import { expect, test } from 'vitest'
import { ApiError, createApi, type Preview } from './api'

const enc = new TextEncoder()

function streamResponse(chunks: string[], failAfter = false): Response {
  let i = 0
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (i < chunks.length) controller.enqueue(enc.encode(chunks[i++]!))
      else if (failAfter) controller.error(new Error("stream cut"))
      else controller.close()
    },
  })
  return new Response(body, { status: 200, headers: { "content-type": "text/plain" } })
}

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const messages = [{ role: 'patient' as const, content: 'salom' }]

test('chat streams chunks to onChunk and resolves the full text', async () => {
  const api = createApi(async () => streamResponse(['Qachon', ' boʻldi?']))
  const seen: string[] = []
  const result = await api.chat('S', { rating: 2, messages }, (t) => seen.push(t))
  expect(seen).toEqual(['Qachon', ' boʻldi?'])
  expect(result).toEqual({ text: 'Qachon boʻldi?', ready: false })
})

test('chat recognises the READY marker, even split across chunks, and never emits it', async () => {
  const seen: string[] = []
  const split = createApi(async () => streamResponse(['<<REA', 'DY>>']))
  expect(await split.chat('S', { rating: 4, messages }, (t) => seen.push(t))).toEqual({ text: '', ready: true })
  expect(seen).toEqual([])
})

test('a stream cut mid-sentence keeps the partial text instead of throwing', async () => {
  const api = createApi(async () => streamResponse(['Qachon'], true))
  expect(await api.chat('S', { rating: 2, messages }, () => {})).toEqual({ text: 'Qachon', ready: false })
})

test('429 becomes ApiError with code and retryAfterSeconds', async () => {
  const api = createApi(async () => jsonResponse({ error: { code: 'rate_limited', retryAfterSeconds: 120 } }, 429))
  await expect(api.preview('S', { rating: 2, messages })).rejects.toMatchObject({
    name: 'ApiError',
    status: 429,
    code: 'rate_limited',
    retryAfterSeconds: 120,
  })
})

test('a network failure becomes ApiError(0, network)', async () => {
  const api = createApi(async () => {
    throw new TypeError('Failed to fetch')
  })
  const err = await api.myFeedback('S').catch((e: unknown) => e)
  expect(err).toBeInstanceOf(ApiError)
  expect(err).toMatchObject({ status: 0, code: 'network' })
})

test('a non-JSON 500 becomes ApiError(500, server_error)', async () => {
  const api = createApi(async () => new Response('<html>boom</html>', { status: 500 }))
  await expect(api.myFeedback('S')).rejects.toMatchObject({ status: 500, code: 'server_error' })
})

test('every call after the session carries the session header', async () => {
  const seen: Array<string | null> = []
  const api = createApi(async (_url, init) => {
    seen.push(new Headers(init?.headers).get('x-medovoz-session'))
    return jsonResponse({ items: [] })
  })
  await api.myFeedback('SESSION-1')
  expect(seen).toEqual(['SESSION-1'])
})

test('submit maps the preview fields into the request body', async () => {
  let body: Record<string, unknown> = {}
  const api = createApi(async (_url, init) => {
    body = JSON.parse(String(init?.body))
    return jsonResponse({ id: 'f1', patientReply: 'rahmat' }, 201)
  })
  const preview = {
    analysis: { title: 't' },
    analysisSource: 'ai',
    signature: 'a'.repeat(64),
    issuedAt: 1234,
  } as unknown as Preview
  const out = await api.submit('S', { rating: 2, messages, preview, oathAccepted: true, replacesId: 'old1' })
  expect(out).toEqual({ id: 'f1', patientReply: 'rahmat' })
  expect(body).toEqual({
    rating: 2,
    messages,
    analysis: { title: 't' },
    analysisSource: 'ai',
    signature: 'a'.repeat(64),
    issuedAt: 1234,
    oathAccepted: true,
    replacesId: 'old1',
  })
})

test('createSession passes the limited marker through', async () => {
  const api = createApi(async () => jsonResponse({ session: 'S', qr: {}, limited: { retryAfterSeconds: 540 } }))
  const out = await api.createSession({ qrToken: 'q', deviceId: 'd', lang: 'uz', turnstileToken: 't' })
  expect(out.limited).toEqual({ retryAfterSeconds: 540 })
})
