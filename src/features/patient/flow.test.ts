import { expect, test } from 'vitest'
import type { Preview, QrInfo } from '@/lib/api'
import { flowReducer, initialFlowState, type FlowEvent, type FlowState } from './flow'

const qr = { qrId: 'q1', kind: 'place', hospital: { id: 'h1', name: 'Shifo' }, department: null, place: null, staff: null } as QrInfo
const preview = { analysis: {}, analysisSource: 'ai', signature: 's', issuedAt: 1 } as unknown as Preview

const run = (events: FlowEvent[], from: FlowState = initialFlowState): FlowState => events.reduce(flowReducer, from)
const toChat = () => run([{ type: 'SESSION_OK', session: 'S', qr }, { type: 'RATE', rating: 2 }])
const toConfirm = () => run([{ type: 'AI_DONE', text: '', ready: true }, { type: 'PREVIEW_OK', preview }], toChat())

test('session ok moves to rating, rating moves to chat', () => {
  expect(run([{ type: 'SESSION_OK', session: 'S', qr }]).phase).toBe('rating')
  const s = toChat()
  expect(s.phase).toBe('chat')
  expect(s.rating).toBe(2)
})

test('session failures map to invalid_qr, rate_limited (with retry) or error', () => {
  expect(run([{ type: 'SESSION_FAILED', code: 'qr_not_found' }]).phase).toBe('invalid_qr')
  const limited = run([{ type: 'SESSION_FAILED', code: 'rate_limited', retryAfterSeconds: 90 }])
  expect(limited.phase).toBe('rate_limited')
  expect(limited.error?.retryAfterSeconds).toBe(90)
  expect(run([{ type: 'SESSION_FAILED', code: 'bot_check_failed' }]).phase).toBe('error')
})

test('patient messages are trimmed, capped at 1500 chars, and empty ones are ignored', () => {
  const s = run([{ type: 'PATIENT_MESSAGE', text: '  salom  ' }], toChat())
  expect(s.messages).toEqual([{ role: 'patient', content: 'salom' }])
  expect(s.aiTyping).toBe(true)
  expect(run([{ type: 'PATIENT_MESSAGE', text: 'x'.repeat(2000) }], toChat()).messages[0]?.content).toHaveLength(1500)
  const base = toChat()
  expect(flowReducer(base, { type: 'PATIENT_MESSAGE', text: '   ' })).toBe(base)
})

test('AI chunks accumulate in aiDraft and AI_DONE commits them as an ai message', () => {
  const s = run(
    [
      { type: 'PATIENT_MESSAGE', text: 'hamshira kelmadi' },
      { type: 'AI_CHUNK', text: 'Qachon' },
      { type: 'AI_CHUNK', text: ' boʻldi?' },
    ],
    toChat(),
  )
  expect(s.aiDraft).toBe('Qachon boʻldi?')
  const done = flowReducer(s, { type: 'AI_DONE', text: 'Qachon boʻldi?', ready: false })
  expect(done.aiTyping).toBe(false)
  expect(done.aiDraft).toBe('')
  expect(done.messages.at(-1)).toEqual({ role: 'ai', content: 'Qachon boʻldi?' })
  expect(done.phase).toBe('chat')
})

test('READY or an empty AI answer moves to analyzing', () => {
  expect(flowReducer(toChat(), { type: 'AI_DONE', text: '', ready: true }).phase).toBe('analyzing')
  expect(flowReducer(toChat(), { type: 'AI_DONE', text: '', ready: false }).phase).toBe('analyzing')
})

test('preview moves to confirm with the oath unchecked; edit goes back to chat', () => {
  const s = toConfirm()
  expect(s.phase).toBe('confirm')
  expect(s.oathAccepted).toBe(false)
  const edited = flowReducer(flowReducer(s, { type: 'TOGGLE_OATH' }), { type: 'EDIT' })
  expect(edited.phase).toBe('chat')
  expect(edited.preview).toBeNull()
  expect(edited.oathAccepted).toBe(false)
})

test('SUBMIT needs the oath and ignores a second tap while submitting', () => {
  const noOath = toConfirm()
  expect(flowReducer(noOath, { type: 'SUBMIT' })).toBe(noOath)
  const ready = flowReducer(noOath, { type: 'TOGGLE_OATH' })
  const submitting = flowReducer(ready, { type: 'SUBMIT' })
  expect(submitting.phase).toBe('submitting')
  expect(flowReducer(submitting, { type: 'SUBMIT' })).toBe(submitting)
})

test('a failed submit returns to confirm with the preview kept; a failed preview returns to chat', () => {
  const submitting = run([{ type: 'TOGGLE_OATH' }, { type: 'SUBMIT' }], toConfirm())
  const failed = flowReducer(submitting, { type: 'FAILED', code: 'network' })
  expect(failed.phase).toBe('confirm')
  expect(failed.error?.code).toBe('network')
  expect(failed.preview).toBe(preview)
  const analyzing = flowReducer(toChat(), { type: 'AI_DONE', text: '', ready: true })
  expect(flowReducer(analyzing, { type: 'FAILED', code: 'server_error' }).phase).toBe('chat')
  expect(flowReducer(failed, { type: 'RETRY' }).error).toBeNull()
})

test('SUBMIT_OK finishes with the patient reply', () => {
  const done = run([{ type: 'TOGGLE_OATH' }, { type: 'SUBMIT' }, { type: 'SUBMIT_OK', patientReply: 'Rahmat' }], toConfirm())
  expect(done.phase).toBe('done')
  expect(done.patientReply).toBe('Rahmat')
})

test('REPLACE remembers which review is being replaced', () => {
  expect(flowReducer(initialFlowState, { type: 'REPLACE', id: 'old1' }).replacesId).toBe('old1')
})

test('events from the wrong phase are ignored', () => {
  const loading = initialFlowState
  expect(flowReducer(loading, { type: 'PATIENT_MESSAGE', text: 'hi' })).toBe(loading)
  const chat = toChat()
  expect(flowReducer(chat, { type: 'TOGGLE_OATH' })).toBe(chat)
})

test('a rate-limited device still gets a session: the limit is remembered, not fatal', () => {
  const s = run([{ type: 'SESSION_OK', session: 'S', qr, limited: { retryAfterSeconds: 540 } }])
  expect(s.phase).toBe('rating')
  expect(s.limited).toEqual({ retryAfterSeconds: 540 })
  expect(run([{ type: 'SESSION_OK', session: 'S', qr }]).limited).toBeNull()
})

test('NEW_REVIEW starts over from the rating screen and keeps the session', () => {
  const done = run([{ type: 'TOGGLE_OATH' }, { type: 'SUBMIT' }, { type: 'SUBMIT_OK', patientReply: 'Rahmat' }], toConfirm())
  const fresh = flowReducer({ ...done, replacesId: 'old' }, { type: 'NEW_REVIEW' })
  expect(fresh.phase).toBe('rating')
  expect(fresh.session).toBe('S')
  expect(fresh.messages).toEqual([])
  expect(fresh.preview).toBeNull()
  expect(fresh.patientReply).toBeNull()
  expect(fresh.replacesId).toBeNull()
})

test('FINISH skips remaining questions once the patient has said something', () => {
  const chat = { ...initialFlowState, phase: 'chat' as const, rating: 2 as const }
  expect(flowReducer(chat, { type: 'FINISH' }).phase).toBe('chat')
  const said = { ...chat, messages: [{ role: 'patient' as const, content: 'Navbat uzun' }] }
  expect(flowReducer(said, { type: 'FINISH' }).phase).toBe('analyzing')
  expect(flowReducer({ ...said, aiTyping: true }, { type: 'FINISH' }).phase).toBe('chat')
})

test('QUICK adds the praise and goes straight to analysis', () => {
  const chat = { ...initialFlowState, phase: 'chat' as const, rating: 5 as const }
  const next = flowReducer(chat, { type: 'QUICK', text: 'Shifokor eʼtiborli' })
  expect(next.phase).toBe('analyzing')
  expect(next.messages).toEqual([{ role: 'patient', content: 'Shifokor eʼtiborli' }])
  expect(flowReducer(chat, { type: 'QUICK', text: '  ' }).phase).toBe('chat')
})
