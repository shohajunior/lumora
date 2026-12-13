import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api, ApiError, type Api, type ChatMessage, type MyFeedbackItem } from '@/lib/api'
import { getDeviceId } from '@/lib/device'
import { getTurnstileToken } from '@/lib/turnstile'
import { rememberVisit } from '@/lib/visits'
import type { Lang } from '@/i18n/detect'
import { flowReducer, initialFlowState, MAX_MESSAGE_CHARS, type Rating } from './flow'

const failure = (e: unknown) => ({
  code: e instanceof ApiError ? e.code : 'server_error',
  retryAfterSeconds: e instanceof ApiError ? e.retryAfterSeconds : undefined,
})

export function usePatientFlow(qrToken: string, apiImpl: Api = api()) {
  const { i18n } = useTranslation()
  const lang = (i18n.language as Lang) ?? 'uz'
  const [state, dispatch] = useReducer(flowReducer, initialFlowState)
  const [myReviews, setMyReviews] = useState<MyFeedbackItem[]>([])
  const [transcribing, setTranscribing] = useState(false)
  const latest = useRef(state)
  latest.current = state
  const submitting = useRef(false)

  const loadMyReviews = useCallback(
    (session: string) => apiImpl.myFeedback(session).then(setMyReviews).catch(() => {}),
    [apiImpl],
  )

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const turnstileToken = await getTurnstileToken(import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '')
        const { session, qr, limited } = await apiImpl.createSession({ qrToken, deviceId: getDeviceId(), lang, turnstileToken })
        if (cancelled) return
        dispatch({ type: 'SESSION_OK', session, qr, limited })
        rememberVisit(qrToken, [qr.staff ? qr.staff.position : qr.place?.name, qr.department?.name, qr.hospital.name].filter(Boolean).join(' · '))
        void loadMyReviews(session)
      } catch (e) {
        if (!cancelled) dispatch({ type: 'SESSION_FAILED', ...failure(e) })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [qrToken])

  const runPreview = useCallback(
    async (session: string, rating: Rating, messages: ChatMessage[]) => {
      try {
        dispatch({ type: 'PREVIEW_OK', preview: await apiImpl.preview(session, { rating, messages }) })
      } catch (e) {
        dispatch({ type: 'FAILED', ...failure(e) })
      }
    },
    [apiImpl],
  )

  const runChat = useCallback(
    async (session: string, rating: Rating, messages: ChatMessage[]) => {
      try {
        const { text, ready } = await apiImpl.chat(session, { rating, messages }, (chunk) =>
          dispatch({ type: 'AI_CHUNK', text: chunk }),
        )
        dispatch({ type: 'AI_DONE', text, ready })
        if (ready || !text.trim()) await runPreview(session, rating, messages)
      } catch (e) {
        dispatch({ type: 'FAILED', ...failure(e) })
      }
    },
    [apiImpl, runPreview],
  )

  const rate = useCallback((rating: Rating) => dispatch({ type: 'RATE', rating }), [])

  const send = useCallback(
    (raw: string) => {
      const s = latest.current
      const text = raw.trim().slice(0, MAX_MESSAGE_CHARS)
      if (s.phase !== 'chat' || !text || !s.session || !s.rating) return
      dispatch({ type: 'PATIENT_MESSAGE', text })
      void runChat(s.session, s.rating, [...s.messages, { role: 'patient', content: text }])
    },
    [runChat],
  )

  const [dictated, setDictated] = useState('')

  const dictate = useCallback(
    async (blob: Blob | null) => {
      const s = latest.current
      if (!blob || !s.session) return
      setTranscribing(true)
      try {
        const text = await apiImpl.transcribe(s.session, blob, lang)
        if (text.trim()) setDictated(text.trim())
        else dispatch({ type: 'FAILED', code: 'stt_empty' })
      } catch (e) {
        dispatch({ type: 'FAILED', ...failure(e) })
      } finally {
        setTranscribing(false)
      }
    },
    [apiImpl, lang],
  )

  const clearDictated = useCallback(() => setDictated(''), [])

  const finish = useCallback(() => {
    const s = latest.current
    if (s.phase !== 'chat' || s.aiTyping || !s.session || !s.rating || !s.messages.some((m) => m.role === 'patient')) return
    dispatch({ type: 'FINISH' })
    void runPreview(s.session, s.rating, s.messages)
  }, [runPreview])

  const quick = useCallback(
    (raw: string) => {
      const s = latest.current
      const text = raw.trim().slice(0, MAX_MESSAGE_CHARS)
      if (s.phase !== 'chat' || !text || !s.session || !s.rating) return
      dispatch({ type: 'QUICK', text })
      void runPreview(s.session, s.rating, [...s.messages, { role: 'patient', content: text }])
    },
    [runPreview],
  )

  const retry = useCallback(() => {
    const s = latest.current
    dispatch({ type: 'RETRY' })

    if (s.phase === 'chat' && s.session && s.rating && s.messages.at(-1)?.role === 'patient') {
      void runChat(s.session, s.rating, s.messages)
    }
  }, [runChat])

  const submit = useCallback(async () => {
    const s = latest.current
    if (submitting.current || s.phase !== 'confirm' || !s.oathAccepted || !s.preview || !s.session || !s.rating) return
    submitting.current = true
    dispatch({ type: 'SUBMIT' })
    try {
      const out = await apiImpl.submit(s.session, {
        rating: s.rating,
        messages: s.messages,
        preview: s.preview,
        oathAccepted: true,
        replacesId: s.replacesId ?? undefined,
      })
      dispatch({ type: 'SUBMIT_OK', patientReply: out.patientReply })
      void loadMyReviews(s.session)
    } catch (e) {
      dispatch({ type: 'FAILED', ...failure(e) })
    } finally {
      submitting.current = false
    }
  }, [apiImpl, loadMyReviews])

  const deleteReview = useCallback(
    async (id: string) => {
      const s = latest.current
      if (!s.session) return
      try {
        await apiImpl.deleteMyFeedback(s.session, id)
        setMyReviews((list) => list.filter((r) => r.id !== id))
      } catch (e) {
        dispatch({ type: 'FAILED', ...failure(e) })
      }
    },
    [apiImpl],
  )

  const changeReview = useCallback((item: MyFeedbackItem) => {
    dispatch({ type: 'REPLACE', id: item.id })
    dispatch({ type: 'RATE', rating: item.rating as Rating })
  }, [])

  return {
    state,
    myReviews,
    transcribing,
    rate,
    send,
    dictated,
    dictate,
    clearDictated,
    edit: () => dispatch({ type: 'EDIT' }),
    newReview: () => dispatch({ type: 'NEW_REVIEW' }),
    toggleOath: () => dispatch({ type: 'TOGGLE_OATH' }),
    submit,
    retry,
    finish,
    quick,
    deleteReview,
    changeReview,
  }
}
