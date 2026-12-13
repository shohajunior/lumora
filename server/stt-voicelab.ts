import { randomUUID } from 'node:crypto'
import type { Lang } from './ai/schema.js'
import type { SttProvider } from './stt.js'

export class VoiceLabError extends Error {
  readonly status: number
  readonly code: string
  constructor(status: number, code: string) {
    super(`voicelab ${status} ${code}`)
    this.status = status
    this.code = code
  }
}

type Deps = {
  apiKey: string
  baseUrl?: string
  fetchImpl?: typeof fetch
  sleep?: (ms: number) => Promise<void>
  now?: () => number
  newKey?: () => string

  deadlineMs?: number
}

const EXTENSION: Record<string, string> = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3' }
const NO_SPEECH = 'no_speech_detected'
const RETRYABLE = new Set([429, 503])
const POLL_MS = 700

async function errorCode(res: Response): Promise<string> {
  const body = (await res.json().catch(() => null)) as { error?: { code?: string } } | null
  return body?.error?.code ?? `http_${res.status}`
}

function waitMs(res: Response, fallback: number): number {
  const seconds = Number(res.headers.get('retry-after'))
  return Number.isFinite(seconds) && seconds > 0 ? Math.min(2000, seconds * 1000) : fallback
}

export function createVoiceLabStt(deps: Deps): SttProvider {
  const base = (deps.baseUrl ?? 'https://api.voicelab.uz').replace(/\/$/, '')
  const doFetch: typeof fetch = deps.fetchImpl ?? ((...args) => fetch(...args))
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)))
  const now = deps.now ?? Date.now
  const newKey = deps.newKey ?? randomUUID
  const deadlineMs = deps.deadlineMs ?? 15_000
  const auth = { authorization: `Bearer ${deps.apiKey}` }
  const itemUrl = (id: string) => `${base}/v1/stt/transcriptions/${encodeURIComponent(id)}`

  const call = async (url: string, init: RequestInit): Promise<Response> => {
    try {
      return await doFetch(url, init)
    } catch {
      throw new VoiceLabError(0, 'network')
    }
  }

  async function upload(audio: Uint8Array, mime: string, lang: Lang, key: string): Promise<string | null> {

    for (let attempt = 0; ; attempt++) {
      const form = new FormData()
      form.append('audio', new Blob([new Uint8Array(audio)], { type: mime }), `voice.${EXTENSION[mime] ?? 'webm'}`)
      form.append('language', lang)
      form.append('include_speakers', 'false')
      let res: Response
      try {
        res = await call(`${base}/v1/stt`, { method: 'POST', headers: { ...auth, 'idempotency-key': key }, body: form })
      } catch (e) {
        if (attempt === 0) {
          await sleep(500)
          continue
        }
        throw e
      }
      if (res.ok) {
        const body = (await res.json().catch(() => null)) as { id?: string } | null
        if (!body?.id) throw new VoiceLabError(res.status, 'bad_response')
        return body.id
      }
      const code = await errorCode(res)
      if (code === NO_SPEECH) return null
      if (attempt === 0 && RETRYABLE.has(res.status)) {
        await sleep(waitMs(res, 500))
        continue
      }
      throw new VoiceLabError(res.status, code)
    }
  }

  async function waitForText(id: string): Promise<string> {
    const until = now() + deadlineMs
    for (;;) {
      const res = await call(itemUrl(id), { headers: auth })
      if (!res.ok && !RETRYABLE.has(res.status)) throw new VoiceLabError(res.status, await errorCode(res))
      if (res.ok) {
        const body = (await res.json().catch(() => null)) as { status?: string; transcript?: string; error?: { code?: string } | string } | null
        if (body?.status === 'completed') return (body.transcript ?? '').trim()
        if (body?.status === 'failed') {
          const code = typeof body.error === 'string' ? body.error : body.error?.code
          if (code === NO_SPEECH) return ''
          throw new VoiceLabError(200, code ?? 'stt_failed')
        }
      }
      if (now() >= until) throw new VoiceLabError(0, 'stt_timeout')
      await sleep(waitMs(res, POLL_MS))
    }
  }

  async function remove(id: string): Promise<void> {
    try {
      const res = await doFetch(itemUrl(id), { method: 'DELETE', headers: auth })
      if (!res.ok && res.status !== 404) console.error(JSON.stringify({ event: 'stt_delete_failed', status: res.status }))
    } catch {
      console.error(JSON.stringify({ event: 'stt_delete_failed', status: 0 }))
    }
  }

  return {
    name: 'voicelab',
    async transcribe(audio, mimeType, lang) {
      const started = now()
      const id = await upload(audio, mimeType, lang, newKey())
      if (id === null) return ''
      try {
        const text = await waitForText(id)
        console.log(JSON.stringify({ stt: 'usage', provider: 'voicelab', ms: now() - started }))
        return text
      } finally {
        await remove(id)
      }
    },
  }
}
