import { expect, test } from 'vitest'
import { createVoiceLabStt, VoiceLabError } from './stt-voicelab'

const AUDIO = new Uint8Array([1, 2, 3, 4])
const KEY = '11111111-2222-4333-8444-555555555555'

type Call = { method: string; url: string; headers: Record<string, string>; body?: FormData }

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } })

function setup(script: { upload?: Array<Response | Error>; polls?: Response[]; deadlineMs?: number }) {
  const calls: Call[] = []
  const uploads = [...(script.upload ?? [json(202, { id: 'stt_1', status: 'queued' })])]
  const polls = [...(script.polls ?? [])]
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? 'GET'
    calls.push({ method, url: String(input), headers: Object.fromEntries(new Headers(init?.headers).entries()), body: init?.body as FormData | undefined })
    if (method === 'POST') {
      const next = uploads.shift() ?? json(500, {})
      if (next instanceof Error) throw next
      return next
    }
    if (method === 'DELETE') return new Response(null, { status: 204 })
    return polls.shift() ?? json(200, { id: 'stt_1', status: 'processing' })
  }) as typeof fetch
  let clock = 0
  const sleeps: number[] = []
  const stt = createVoiceLabStt({
    apiKey: 'vlk_test',
    fetchImpl,
    sleep: async (ms) => {
      sleeps.push(ms)
      clock += ms
    },
    now: () => clock,
    newKey: () => KEY,
    deadlineMs: script.deadlineMs ?? 5000,
  })
  return { stt, calls, sleeps }
}

const deletes = (calls: Call[]) => calls.filter((c) => c.method === 'DELETE')

test('uploads with the key and an idempotency key, waits for the text, then deletes the job', async () => {
  const { stt, calls } = setup({
    polls: [json(200, { id: 'stt_1', status: 'queued' }), json(200, { id: 'stt_1', status: 'processing' }), json(200, { id: 'stt_1', status: 'completed', transcript: '  Kecha hamshira kelmadi  ' })],
  })
  await expect(stt.transcribe(AUDIO, 'audio/webm', 'uz')).resolves.toBe('Kecha hamshira kelmadi')

  const post = calls[0]!
  expect(post.method).toBe('POST')
  expect(post.url).toBe('https://api.voicelab.uz/v1/stt')
  expect(post.headers.authorization).toBe('Bearer vlk_test')
  expect(post.headers['idempotency-key']).toBe(KEY)
  expect(post.body?.get('language')).toBe('uz')
  expect(post.body?.get('include_speakers')).toBe('false')
  const file = post.body?.get('audio') as File
  expect(file.name).toBe('voice.webm')
  expect(file.type).toBe('audio/webm')
  expect(file.size).toBe(4)

  expect(calls.filter((c) => c.method === 'GET').every((c) => c.url === 'https://api.voicelab.uz/v1/stt/transcriptions/stt_1')).toBe(true)
  expect(deletes(calls).map((c) => c.url)).toEqual(['https://api.voicelab.uz/v1/stt/transcriptions/stt_1'])
})

test('sends the language the patient chose', async () => {
  const { stt, calls } = setup({ polls: [json(200, { status: 'completed', transcript: 'ok' })] })
  await stt.transcribe(AUDIO, 'audio/ogg', 'ru')
  expect(calls[0]!.body?.get('language')).toBe('ru')
  expect((calls[0]!.body!.get('audio') as File).name).toBe('voice.ogg')
})

test('silence is an empty text, not an error, whether VoiceLab says so at upload or later', async () => {
  const atUpload = setup({ upload: [json(422, { error: { code: 'no_speech_detected' } })] })
  await expect(atUpload.stt.transcribe(AUDIO, 'audio/webm', 'uz')).resolves.toBe('')
  expect(deletes(atUpload.calls)).toHaveLength(0)

  const later = setup({ polls: [json(200, { status: 'failed', error: { code: 'no_speech_detected' } })] })
  await expect(later.stt.transcribe(AUDIO, 'audio/webm', 'uz')).resolves.toBe('')
  expect(deletes(later.calls)).toHaveLength(1)
})

test('a failed job throws with its code and is still deleted', async () => {
  const { stt, calls } = setup({ polls: [json(200, { status: 'failed', error: { code: 'invalid_audio' } })] })
  await expect(stt.transcribe(AUDIO, 'audio/webm', 'uz')).rejects.toMatchObject({ code: 'invalid_audio' })
  expect(deletes(calls)).toHaveLength(1)
})

test('an outage at upload is retried once with the same idempotency key', async () => {
  const { stt, calls, sleeps } = setup({
    upload: [json(503, { error: { code: 'stt_unavailable' } }, { 'retry-after': '1' }), json(202, { id: 'stt_1', status: 'queued' })],
    polls: [json(200, { status: 'completed', transcript: 'ok' })],
  })
  await expect(stt.transcribe(AUDIO, 'audio/webm', 'uz')).resolves.toBe('ok')
  const posts = calls.filter((c) => c.method === 'POST')
  expect(posts).toHaveLength(2)
  expect(posts.map((p) => p.headers['idempotency-key'])).toEqual([KEY, KEY])
  expect(sleeps[0]).toBe(1000)
})

test('a network error at upload is retried once, then reported', async () => {
  const { stt } = setup({ upload: [new TypeError('fetch failed'), new TypeError('fetch failed')] })
  await expect(stt.transcribe(AUDIO, 'audio/webm', 'uz')).rejects.toMatchObject({ code: 'network' })
})

test('no credits is not retried', async () => {
  const { stt, calls } = setup({ upload: [json(402, { error: { code: 'insufficient_credits' } })] })
  const err = await stt.transcribe(AUDIO, 'audio/webm', 'uz').catch((e: unknown) => e)
  expect(err).toBeInstanceOf(VoiceLabError)
  expect(err).toMatchObject({ status: 402, code: 'insufficient_credits' })
  expect(calls.filter((c) => c.method === 'POST')).toHaveLength(1)
})

test('gives up after the deadline, and still deletes the job', async () => {
  const { stt, calls } = setup({ deadlineMs: 3000 })
  await expect(stt.transcribe(AUDIO, 'audio/webm', 'uz')).rejects.toMatchObject({ code: 'stt_timeout' })
  expect(deletes(calls)).toHaveLength(1)
})

test('Retry-After while polling is honoured but capped at 2 seconds', async () => {
  const { stt, sleeps } = setup({
    polls: [json(200, { status: 'processing' }, { 'retry-after': '30' }), json(200, { status: 'completed', transcript: 'ok' })],
  })
  await stt.transcribe(AUDIO, 'audio/webm', 'uz')
  expect(sleeps).toEqual([2000])
})
