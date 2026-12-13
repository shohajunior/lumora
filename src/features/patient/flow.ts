import type { ChatMessage, Preview, QrInfo } from '@/lib/api'

export type Phase =
  | 'loading'
  | 'invalid_qr'
  | 'rate_limited'
  | 'rating'
  | 'chat'
  | 'analyzing'
  | 'confirm'
  | 'submitting'
  | 'done'
  | 'error'

export type Rating = 1 | 2 | 3 | 4 | 5

export type FlowState = {
  phase: Phase
  qr: QrInfo | null
  session: string | null
  rating: Rating | null
  messages: ChatMessage[]

  aiDraft: string
  aiTyping: boolean
  preview: Preview | null
  oathAccepted: boolean
  patientReply: string | null
  error: { code: string; retryAfterSeconds?: number } | null
  replacesId: string | null

  limited: { retryAfterSeconds: number } | null
}

export type FlowEvent =
  | { type: 'SESSION_OK'; session: string; qr: QrInfo; limited?: { retryAfterSeconds: number } | null }
  | { type: 'SESSION_FAILED'; code: string; retryAfterSeconds?: number }
  | { type: 'RATE'; rating: Rating }
  | { type: 'PATIENT_MESSAGE'; text: string }
  | { type: 'AI_CHUNK'; text: string }
  | { type: 'AI_DONE'; text: string; ready: boolean }
  | { type: 'PREVIEW_OK'; preview: Preview }
  | { type: 'EDIT' }
  | { type: 'TOGGLE_OATH' }
  | { type: 'SUBMIT' }
  | { type: 'SUBMIT_OK'; patientReply: string }
  | { type: 'FAILED'; code: string; retryAfterSeconds?: number }
  | { type: 'RETRY' }
  | { type: 'REPLACE'; id: string }
  | { type: 'NEW_REVIEW' }
  | { type: 'FINISH' }
  | { type: 'QUICK'; text: string }

export const MAX_MESSAGE_CHARS = 1500

export const initialFlowState: FlowState = {
  phase: 'loading',
  qr: null,
  session: null,
  rating: null,
  messages: [],
  aiDraft: '',
  aiTyping: false,
  preview: null,
  oathAccepted: false,
  patientReply: null,
  error: null,
  replacesId: null,
  limited: null,
}

export function flowReducer(state: FlowState, event: FlowEvent): FlowState {
  switch (event.type) {
    case 'SESSION_OK':
      return { ...state, phase: 'rating', session: event.session, qr: event.qr, limited: event.limited ?? null, error: null }

    case 'SESSION_FAILED': {
      const phase: Phase =
        event.code === 'qr_not_found' ? 'invalid_qr' : event.code === 'rate_limited' ? 'rate_limited' : 'error'
      return { ...state, phase, error: { code: event.code, retryAfterSeconds: event.retryAfterSeconds } }
    }

    case 'RATE':
      return { ...state, phase: 'chat', rating: event.rating, messages: [], aiDraft: '', aiTyping: false, preview: null, oathAccepted: false, error: null }

    case 'PATIENT_MESSAGE': {
      if (state.phase !== 'chat') return state
      const text = event.text.trim().slice(0, MAX_MESSAGE_CHARS)
      if (!text) return state
      return { ...state, messages: [...state.messages, { role: 'patient', content: text }], aiDraft: '', aiTyping: true, error: null }
    }

    case 'AI_CHUNK':
      return state.phase === 'chat' ? { ...state, aiDraft: state.aiDraft + event.text, aiTyping: true } : state

    case 'AI_DONE': {
      if (state.phase !== 'chat') return state
      const base = { ...state, aiDraft: '', aiTyping: false }
      if (event.ready || !event.text.trim()) return { ...base, phase: 'analyzing' }
      return { ...base, messages: [...state.messages, { role: 'ai', content: event.text }] }
    }

    case 'PREVIEW_OK':
      return state.phase === 'analyzing' ? { ...state, phase: 'confirm', preview: event.preview, oathAccepted: false } : state

    case 'EDIT':
      return state.phase === 'confirm' ? { ...state, phase: 'chat', preview: null, oathAccepted: false } : state

    case 'TOGGLE_OATH':
      return state.phase === 'confirm' ? { ...state, oathAccepted: !state.oathAccepted } : state

    case 'SUBMIT':
      return state.phase === 'confirm' && state.oathAccepted ? { ...state, phase: 'submitting', error: null } : state

    case 'SUBMIT_OK':
      return state.phase === 'submitting' ? { ...state, phase: 'done', patientReply: event.patientReply, error: null } : state

    case 'FAILED': {
      const error = { code: event.code, retryAfterSeconds: event.retryAfterSeconds }
      const next = { ...state, error, aiDraft: '', aiTyping: false }
      if (state.phase === 'submitting') return { ...next, phase: 'confirm' }
      if (state.phase === 'analyzing') return { ...next, phase: 'chat' }
      return next
    }

    case 'RETRY':
      return { ...state, error: null }

    case 'REPLACE':
      return { ...state, replacesId: event.id }

    case 'FINISH':
      return state.phase === 'chat' && !state.aiTyping && state.messages.some((m) => m.role === 'patient')
        ? { ...state, phase: 'analyzing', aiDraft: '', error: null }
        : state

    case 'QUICK': {
      const text = event.text.trim().slice(0, MAX_MESSAGE_CHARS)
      if (state.phase !== 'chat' || !text) return state
      return { ...state, phase: 'analyzing', messages: [...state.messages, { role: 'patient', content: text }], aiDraft: '', aiTyping: false, error: null }
    }

    case 'NEW_REVIEW':
      return {
        ...state,
        phase: 'rating',
        rating: null,
        messages: [],
        aiDraft: '',
        aiTyping: false,
        preview: null,
        oathAccepted: false,
        patientReply: null,
        error: null,
        replacesId: null,
      }
  }
}
