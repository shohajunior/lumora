import type { ChatMessage } from '../../server/ai/prompts'
import type { FeedbackAnalysis } from '../../server/ai/schema'
import type { MyFeedbackItem } from '../../server/contracts'
import type { QrInfo } from '../../server/qr'
import type { Lang } from '@/i18n/detect'

export type { MyFeedbackItem, QrInfo, FeedbackAnalysis, ChatMessage }

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly retryAfterSeconds?: number

  constructor(status: number, code: string, retryAfterSeconds?: number) {
    super(code)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.retryAfterSeconds = retryAfterSeconds
  }
}

export type Preview = {
  analysis: FeedbackAnalysis
  analysisSource: 'ai' | 'fallback'
  signature: string
  issuedAt: number
}

type ChatBody = { rating: number; messages: ChatMessage[] }

export interface Api {
  createSession(input: { qrToken: string; deviceId: string; lang: Lang; turnstileToken: string }): Promise<{ session: string; qr: QrInfo; limited: { retryAfterSeconds: number } | null }>
  chat(session: string, body: ChatBody, onChunk: (text: string) => void): Promise<{ text: string; ready: boolean }>
  preview(session: string, body: ChatBody): Promise<Preview>
  submit(
    session: string,
    body: ChatBody & { preview: Preview; oathAccepted: true; replacesId?: string },
  ): Promise<{ id: string; patientReply: string }>
  transcribe(session: string, audio: Blob, lang: Lang): Promise<string>
  myFeedback(session: string): Promise<MyFeedbackItem[]>
  deleteMyFeedback(session: string, id: string): Promise<void>
}

const READY_MARKER = '<<READY>>'
const SESSION_HEADER = 'x-medovoz-session'

export function createApi(
  fetchImpl: typeof fetch = (...args) => fetch(...args),
  base = '',
): Api {
  async function call(path: string, init: RequestInit = {}, session?: string): Promise<Response> {
    const headers = new Headers(init.headers)
    if (session) headers.set(SESSION_HEADER, session)
    let res: Response
    try {
      res = await fetchImpl(base + path, { ...init, headers })
    } catch {
      throw new ApiError(0, 'network')
    }
    if (res.ok) return res
    let code = 'server_error'
    let retryAfterSeconds: number | undefined
    try {
      const data = (await res.json()) as { error?: { code?: string; retryAfterSeconds?: number } }
      code = data.error?.code ?? code
      retryAfterSeconds = data.error?.retryAfterSeconds
    } catch {
    }
    throw new ApiError(res.status, code, retryAfterSeconds)
  }

  const postJson = (path: string, body: unknown, session?: string) =>
    call(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }, session)

  return {
    async createSession(input) {
      return (await postJson('/api/session', input)).json()
    },

    async chat(session, body, onChunk) {
      const res = await postJson('/api/chat', body, session)
      const reader = res.body?.getReader()
      if (!reader) return { text: '', ready: false }
      const decoder = new TextDecoder()
      let acc = ''
      let emitted = 0
      try {
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          acc += decoder.decode(value, { stream: true })

          if (READY_MARKER.startsWith(acc.trimStart())) continue
          onChunk(acc.slice(emitted))
          emitted = acc.length
        }
      } catch {
      }
      if (acc.trim() === READY_MARKER) return { text: '', ready: true }
      if (acc.length > emitted) onChunk(acc.slice(emitted))
      return { text: acc, ready: false }
    },

    async preview(session, body) {
      return (await postJson('/api/feedback/preview', body, session)).json()
    },

    async submit(session, { rating, messages, preview, oathAccepted, replacesId }) {
      const res = await postJson(
        '/api/feedback',
        {
          rating,
          messages,
          analysis: preview.analysis,
          analysisSource: preview.analysisSource,
          signature: preview.signature,
          issuedAt: preview.issuedAt,
          oathAccepted,
          replacesId,
        },
        session,
      )
      return res.json()
    },

    async transcribe(session, audio, lang) {
      const form = new FormData()
      form.append('audio', audio, 'voice')
      form.append('lang', lang)
      const res = await call('/api/stt', { method: 'POST', body: form }, session)
      return ((await res.json()) as { text: string }).text
    },

    async myFeedback(session) {
      const res = await call('/api/my-feedback', {}, session)
      return ((await res.json()) as { items: MyFeedbackItem[] }).items
    },

    async deleteMyFeedback(session, id) {
      await call(`/api/my-feedback?id=${encodeURIComponent(id)}`, { method: 'DELETE' }, session)
    },
  }
}

let shared: Api | undefined
export const api = (): Api => (shared ??= createApi())
