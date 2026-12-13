import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import type { Lang } from '@/i18n/detect'
import { usePatientFlow } from '@/features/patient/usePatientFlow'
import { useVoiceRecorder } from '@/features/patient/useVoiceRecorder'
import {
  AnonSheet,
  ChatScreen,
  ConfirmScreen,
  DoneScreen,
  LoadingScreen,
  MenuScreen,
  MyReviewsScreen,
  NoMicScreen,
  RatingScreen,
  StateScreen,
  TermsScreen,
} from '@/features/patient/screens'

type View = 'flow' | 'menu' | 'mine' | 'terms'

const DAILY_LIMIT = 2

export default function PatientQr() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const params = useParams()
  const token = params.token ?? (params.slug && params.kind && params.id ? `web:${params.slug}:${params.kind}:${params.id}` : '')
  const flow = usePatientFlow(token)
  const { state } = flow
  const [view, setView] = useState<View>('flow')
  const [returnTo, setReturnTo] = useState<View>('flow')
  const [anonOpen, setAnonOpen] = useState(false)
  const [micHelp, setMicHelp] = useState(false)
  const voice = useVoiceRecorder((blob) => void flow.dictate(blob))

  const openMenu = () => setView(view === 'menu' ? 'flow' : 'menu')
  const openTerms = () => {
    setAnonOpen(false)
    setReturnTo(view === 'menu' || view === 'terms' ? 'flow' : view)
    setView('terms')
  }

  const errorText = (code: string | undefined) => {
    if (!code) return null
    if (code === 'rate_limited') return t('p.state.limitTitle')
    if (code === 'stt_empty' || code === 'stt_failed') return t('patient.voice.denied')
    return t('p.state.serverTitle')
  }

  const anon = anonOpen ? <AnonSheet onClose={() => setAnonOpen(false)} onTerms={openTerms} /> : null

  if (state.phase === 'loading') return <LoadingScreen />
  if (state.phase === 'invalid_qr')
    return <StateScreen title={t('p.state.qrTitle')} body={t('p.state.qrBody')} action={t('p.state.qrBtn')} onAction={() => window.location.reload()} />
  if (state.phase === 'rate_limited')
    return <StateScreen title={t('p.state.limitTitle')} body={t('p.state.limitBody')} action={t('p.state.retry')} onAction={() => window.location.reload()} />
  if (state.phase === 'error' || !state.qr)
    return <StateScreen title={t('p.state.serverTitle')} body={t('p.state.serverBody')} action={t('p.state.retry')} onAction={() => window.location.reload()} />

  const qr = state.qr

  if (view === 'terms') return <TermsScreen onBack={() => setView(returnTo)} />

  if (view === 'menu')
    return (
      <>
        <MenuScreen onClose={() => setView('flow')} onMine={() => setView('mine')} onWhy={() => setAnonOpen(true)} onTerms={openTerms} />
        {anon}
      </>
    )

  const todayCount = flow.myReviews.filter((r) => new Date(r.createdAt).toDateString() === new Date().toDateString()).length

  if (view === 'mine')
    return (
      <MyReviewsScreen
        qr={qr}
        items={flow.myReviews}
        remaining={Math.max(0, DAILY_LIMIT - todayCount)}
        canWrite={!state.limited}
        onMenu={openMenu}
        onChange={(item) => {
          flow.changeReview(item)
          setView('flow')
        }}
        onDelete={flow.deleteReview}
        onNew={() => {
          flow.newReview()
          setView('flow')
        }}
      />
    )

  if (state.phase === 'rating' && state.limited && !state.replacesId)
    return (
      <StateScreen
        title={t('p.state.limitTitle')}
        body={t('p.state.limitBody')}
        action={t('p.state.limitBtn')}
        onAction={() => setView('mine')}
        onMenu={openMenu}
      />
    )

  if (state.phase === 'rating')
    return (
      <>
        <RatingScreen qr={qr} onRate={flow.rate} onMenu={openMenu} onWhy={() => setAnonOpen(true)} />
        {anon}
      </>
    )

  if ((state.phase === 'chat' || state.phase === 'analyzing') && state.rating) {
    if (voice.state === 'denied' && micHelp)
      return (
        <NoMicScreen
          qr={qr}
          onBack={() => setMicHelp(false)}
          onRetry={() => void voice.start()}
          onText={() => setMicHelp(false)}
        />
      )
    const offline = state.error?.code === 'network'
    return (
      <ChatScreen
        qr={qr}
        rating={state.rating}
        messages={state.messages}
        aiDraft={state.aiDraft}
        aiTyping={state.aiTyping}
        analyzing={state.phase === 'analyzing'}
        transcribing={flow.transcribing}
        offline={offline}
        errorText={offline ? null : errorText(state.error?.code)}
        onBack={() => (state.replacesId ? setView('mine') : flow.newReview())}
        onSend={flow.send}
        onRetry={flow.retry}
        onFinish={flow.finish}
        onQuick={flow.quick}
        dictated={flow.dictated}
        onDictatedUsed={flow.clearDictated}
        voice={{
          state: voice.state,
          elapsedMs: voice.elapsedMs,
          levels: voice.levels,
          start: () => {
            setMicHelp(true)
            void voice.start()
          },
          stopAndTranscribe: () => void voice.stop().then((blob) => flow.dictate(blob)),
          cancel: voice.cancel,
        }}
      />
    )
  }

  if ((state.phase === 'confirm' || state.phase === 'submitting') && state.preview && state.rating)
    return (
      <ConfirmScreen
        summary={state.preview.analysis.translations[lang] ?? state.preview.analysis.summary}
        rating={state.rating}
        qr={qr}
        oath={state.oathAccepted}
        submitting={state.phase === 'submitting'}
        errorText={errorText(state.error?.code)}
        onToggleOath={flow.toggleOath}
        onEdit={flow.edit}
        onSubmit={() => void flow.submit()}
        onTerms={openTerms}
      />
    )

  if (state.phase === 'done')
    return (
      <>
        <DoneScreen reply={state.patientReply ?? state.preview?.analysis.patient_reply ?? ''} onMenu={openMenu} onClose={() => setView('mine')} />
        {anon}
      </>
    )

  return <LoadingScreen />
}
