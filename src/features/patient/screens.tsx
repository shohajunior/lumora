import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ArrowUp,
  Square,
  BedDouble,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock,
  FileText,
  Globe,
  HeartPulse,
  Hospital,
  LifeBuoy,
  Mic,
  Pencil,
  QrCode,
  RotateCw,
  ShieldCheck,
  Trash2,
  TriangleAlert,
  User,
  X,
} from 'lucide-react'
import { NurseBee } from '@/components/mascot/NurseBee'
import { Flag } from '@/components/Flag'
import { Select } from '@/components/Select'
import { localizeName } from '@/lib/localize'
import { LANGS, setLanguage, type Lang } from '@/i18n'
import type { MyFeedbackItem, QrInfo } from '@/lib/api'
import type { Rating } from './flow'
import { formatTimer, WAVE_BARS } from './voice'
import {
  AiBubble,
  AppHeader,
  BackHeader,
  C,
  chip,
  disabledButton,
  Glass,
  icon,
  PatientBubble,
  primaryButton,
  roundButton,
  Screen,
  secondaryButton,
  Sheet,
  SHADOW,
  Typing,
} from './ui'

export function placeTitle(qr: QrInfo | null): { title: string; subtitle: string } {
  if (!qr) return { title: '', subtitle: '' }
  if (qr.staff) return { title: qr.staff.fullName, subtitle: [localizeName(qr.staff.position), localizeName(qr.department?.name)].filter(Boolean).join(' · ') }
  return { title: localizeName(qr.department?.name ?? qr.hospital.name), subtitle: localizeName(qr.place?.name) }
}

export function placeLine(qr: QrInfo | null): string {
  const { title, subtitle } = placeTitle(qr)
  return [title, subtitle].filter(Boolean).join(' · ')
}

const FACES: Record<Rating, ReactNode> = {
  1: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M7.5 17c1-2.2 2.7-3 4.5-3s3.5.8 4.5 3" />
      <path d="M8.5 10.5h.01M15.5 10.5h.01" />
      <path d="M6.5 7.5l3.5 1.2M17.5 7.5l-3.5 1.2" />
    </>
  ),
  2: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M16 16s-1.5-2-4-2-4 2-4 2" />
      <path d="M9 9h.01M15 9h.01" />
    </>
  ),
  3: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 15h8" />
      <path d="M9 9h.01M15 9h.01" />
    </>
  ),
  4: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2" />
      <path d="M9 9h.01M15 9h.01" />
    </>
  ),
  5: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M17.5 13.5a5.5 5.5 0 0 1-11 0z" />
      <path d="M9 9h.01M15 9h.01" />
    </>
  ),
}

function PlaceCard({ qr }: { qr: QrInfo }) {
  const { title, subtitle } = placeTitle(qr)
  const doctor = !!qr.staff
  return (
    <Glass style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
      <span
        style={{
          width: doctor ? 56 : 48,
          height: doctor ? 56 : 48,
          flex: 'none',
          borderRadius: 999,
          background: doctor ? C.mist : C.greenLight,
          border: doctor ? `1px solid ${C.line}` : 'none',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {doctor ? <User {...icon(C.muted, 26)} /> : <BedDouble {...icon(C.green)} />}
      </span>
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <span style={{ fontSize: 17, fontWeight: 600 }}>{title}</span>
        {subtitle && <span style={{ fontSize: 15, color: C.muted }}>{subtitle}</span>}
      </div>
    </Glass>
  )
}

function WhyAnonLink({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        height: 48,
        flex: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        fontSize: 15,
        fontWeight: 600,
        color: C.ink,
        background: 'transparent',
        border: 'none',
        fontFamily: 'inherit',
        cursor: 'pointer',
      }}
    >
      <ShieldCheck {...icon(C.green, 18)} />
      <span style={{ textDecoration: 'underline' }}>{t('p.whyAnon')}</span>
    </button>
  )
}

export function RatingScreen({ qr, onRate, onMenu, onWhy }: { qr: QrInfo; onRate: (r: Rating) => void; onMenu: () => void; onWhy: () => void }) {
  const { t } = useTranslation()
  const [picked, setPicked] = useState<Rating | null>(null)
  const pick = (r: Rating) => {
    setPicked(r)
    window.setTimeout(() => onRate(r), 180)
  }
  return (
    <Screen>
      <AppHeader onMenu={onMenu} />
      <PlaceCard qr={qr} />
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, paddingTop: 8 }}>
        <NurseBee pose="salom" />
        <div style={{ background: C.honeyLight, borderRadius: '20px 20px 20px 6px', padding: '14px 16px', fontSize: 17, fontWeight: 600, lineHeight: 1.4 }}>
          {t('p.rating.greeting')}
        </div>
      </div>
      <div style={{ flex: 1 }} />
      <Glass style={{ padding: '20px 8px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={{ fontSize: 15, color: C.muted, padding: '0 8px' }}>{t('p.rating.hint')}</span>
        <div style={{ display: 'flex', gap: 4 }}>
          {([1, 2, 3, 4, 5] as Rating[]).map((r) => {
            const on = picked === r
            return (
              <button
                key={r}
                type="button"
                aria-pressed={on}
                onClick={() => pick(r)}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                  fontFamily: 'inherit',
                  color: C.ink,
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    width: 56,
                    height: 56,
                    boxSizing: 'border-box',
                    borderRadius: 999,
                    background: on ? C.honey : C.white,
                    border: `1px solid ${on ? C.honey : C.line}`,
                    boxShadow: on ? `0 0 0 3px ${C.white}, 0 0 0 5px ${C.green}` : 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background 150ms, box-shadow 150ms',
                  }}
                >
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {FACES[r]}
                  </svg>
                </span>
                <span style={{ fontSize: 13, fontWeight: on ? 800 : 600, lineHeight: 1.25, textAlign: 'center' }}>{t(`patient.rating.${r}`)}</span>
              </button>
            )
          })}
        </div>
      </Glass>
      <WhyAnonLink onClick={onWhy} />
    </Screen>
  )
}

export type ChatScreenProps = {
  qr: QrInfo
  rating: Rating
  messages: { role: 'patient' | 'ai'; content: string }[]
  aiDraft: string
  aiTyping: boolean
  analyzing: boolean
  transcribing: boolean
  offline: boolean
  errorText: string | null
  onBack: () => void
  onSend: (text: string) => void
  onRetry: () => void
  onFinish: () => void
  onQuick: (text: string) => void
  dictated: string
  onDictatedUsed: () => void
  voice: {
    state: 'idle' | 'recording' | 'denied' | 'unsupported'
    elapsedMs: number
    levels: number[]
    start: () => void
    stopAndTranscribe: () => void
    cancel: () => void
  }
}

const COMPOSER_MAX_HEIGHT = 132

const composerField: CSSProperties = {
  flex: 1,
  minWidth: 0,
  boxSizing: 'border-box',
  border: 'none',
  outline: 'none',
  background: 'transparent',
  resize: 'none',
  overflowY: 'auto',
  maxHeight: COMPOSER_MAX_HEIGHT,
  padding: '8px 0',
  fontFamily: 'inherit',
  // 16px or more, otherwise iOS zooms the page when the field gets focus.
  fontSize: 17,
  lineHeight: '24px',
  color: C.ink,
}

const composerButton: CSSProperties = { ...roundButton, width: 40, height: 40, border: 'none' }

export function ChatScreen(props: ChatScreenProps) {
  const { t } = useTranslation()
  const { qr, rating, messages, aiDraft, aiTyping, analyzing, transcribing, offline, errorText, voice } = props
  const [draft, setDraft] = useState('')
  const input = useRef<HTMLTextAreaElement>(null)
  const bottom = useRef<HTMLDivElement>(null)
  const ratingLabel = t(`patient.rating.${rating}`)
  const empty = messages.length === 0 && !aiTyping
  const busy = aiTyping || analyzing || transcribing
  const lastIsAi = messages.at(-1)?.role === 'ai'
  const praise = rating >= 4 && empty
  const [liked, setLiked] = useState<string[]>([])
  const praiseChips = [1, 2, 3, 4, 5, 6].map((i) => t(`p.praise.chips.${i}`))
  const sendPraise = () => {
    const text = [liked.join(', '), draft.trim()].filter(Boolean).join('. ')
    if (!text || busy) return
    props.onQuick(text)
    setDraft('')
  }

  useEffect(() => {
    if (!props.dictated) return
    setDraft((d) => [d.trim(), props.dictated].filter(Boolean).join(' '))
    props.onDictatedUsed()
    input.current?.focus()
  }, [props.dictated])

  // The field grows with the text (up to five lines) instead of scrolling one line sideways.
  useLayoutEffect(() => {
    const el = input.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, COMPOSER_MAX_HEIGHT)}px`
  }, [draft])

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [messages.length, aiDraft, aiTyping, analyzing, offline])

  const send = (text = draft) => {
    if (!text.trim() || busy) return
    props.onSend(text)
    setDraft('')
  }

  const submit = () => (praise ? sendPraise() : send())
  // Enter sends (the keyboard shows a send key); Shift+Enter starts a new line on a hardware keyboard.
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
    e.preventDefault()
    submit()
  }

  const topics = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => t(`p.chat.topics.${i}`))

  return (
    <Screen style={{ height: '100dvh', minHeight: 0 }}>
      <BackHeader onBack={props.onBack} title={t('p.assistant')} subtitle={placeLine(qr)} anon />

      {praise ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>
          <NurseBee pose="tayyor" />
          <span style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.25 }}>{qr.staff ? t('p.praise.titleDoctor') : t('p.praise.title')}</span>
          <span style={{ fontSize: 15, color: C.muted }}>{t('p.praise.hint')}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {praiseChips.map((c) => {
              const on = liked.includes(c)
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setLiked((l) => (on ? l.filter((x) => x !== c) : [...l, c]))}
                  style={{ ...chip, background: on ? C.greenLight : C.white, border: on ? `2px solid ${C.green}` : `1px solid ${C.line}` }}
                >
                  {c}
                </button>
              )
            })}
          </div>
          <button type="button" onClick={sendPraise} disabled={busy || (!liked.length && !draft.trim())} style={busy || (!liked.length && !draft.trim()) ? disabledButton : primaryButton}>
            {qr.staff ? t('p.praise.sendDoctor') : t('p.praise.send')}
          </button>
        </div>
      ) : empty ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>
          <NurseBee pose="tinglayapti" />
          <span style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.3 }}>{t('p.chat.emptyTitle')}</span>
          <span style={{ fontSize: 15, color: C.muted }}>{t('p.chat.emptyHint')}</span>
        </div>
      ) : (
        <div aria-live="polite" style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ flex: 1 }} />
          <span
            style={{
              alignSelf: 'center',
              height: 32,
              padding: '0 12px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.92)',
              border: `1px solid ${C.line}`,
              fontSize: 13,
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              flex: 'none',
            }}
          >
            {ratingLabel}
          </span>
          <AiBubble avatar={<NurseBee pose="avatar" size={44} />}>
            {t(rating >= 4 ? 'p.chat.firstPraise' : 'p.chat.firstProblem', { rating: ratingLabel })}
          </AiBubble>
          {messages.map((m, i) =>
            m.role === 'ai' ? (
              <AiBubble key={i} avatar={<NurseBee pose="avatar" size={44} />}>
                {m.content}
              </AiBubble>
            ) : (
              <PatientBubble
                key={i}
                footer={
                  offline && i === messages.length - 1 ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: C.crit }}>
                      <CircleAlert {...icon(C.crit, 14)} />
                      {t('p.chat.notSent')}
                    </span>
                  ) : undefined
                }
              >
                {m.content}
              </PatientBubble>
            ),
          )}
          {aiDraft && <AiBubble avatar={<NurseBee pose="avatar" size={44} />}>{aiDraft}</AiBubble>}
          {aiTyping && !aiDraft && (
            <AiBubble avatar={<NurseBee pose="avatar" size={44} />}>
              <Typing />
              <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{t('p.chat.typing')}</span>
            </AiBubble>
          )}
          {analyzing && (
            <AiBubble avatar={<NurseBee pose="avatar" size={44} />}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <Typing />
                {t('p.chat.analyzing')}
              </span>
            </AiBubble>
          )}
          {transcribing && <span style={{ alignSelf: 'flex-end', fontSize: 13, color: C.muted }}>{t('p.chat.transcribing')}</span>}
          <div ref={bottom} />
        </div>
      )}

      {offline ? (
        <Glass style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <NurseBee pose="uzr" size={72} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 17, fontWeight: 800 }}>{t('p.state.offlineTitle')}</span>
              <span style={{ fontSize: 15 }}>{t('p.state.offlineBody')}</span>
            </div>
          </div>
          <button type="button" onClick={props.onRetry} style={primaryButton}>
            <RotateCw {...icon(C.white, 20)} />
            {t('p.state.retry')}
          </button>
        </Glass>
      ) : (
        <>
          {errorText && (
            <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#FBEADF', borderRadius: 16, padding: '12px 16px', flex: 'none' }}>
              <span style={{ flex: 1, fontSize: 15 }}>{errorText}</span>
              <button type="button" onClick={props.onRetry} style={{ ...chip, height: 40 }}>
                {t('p.state.retry')}
              </button>
            </div>
          )}
          {!analyzing && !praise && (empty || lastIsAi) && voice.state !== 'recording' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, flex: 'none' }}>
              {empty
                ? topics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      style={chip}
                      onClick={() => {
                        setDraft(`${topic}. `)
                        input.current?.focus()
                      }}
                    >
                      {topic}
                    </button>
                  ))
                : (
                    <>
                      <button type="button" style={chip} disabled={busy} onClick={() => send(t('p.chat.quickDontKnow'))}>
                        {t('p.chat.quickDontKnow')}
                      </button>
                      <button type="button" style={{ ...chip, background: C.greenLight, border: `1px solid ${C.green}` }} disabled={busy} onClick={props.onFinish}>
                        {t('p.chat.sendAsIs')}
                      </button>
                    </>
                  )}
            </div>
          )}
          {voice.state === 'recording' ? (
            <RecordingBar elapsedMs={voice.elapsedMs} levels={voice.levels} onCancel={voice.cancel} onStop={voice.stopAndTranscribe} />
          ) : (
            !analyzing && (
              // Not a <form>: Safari and Chrome offer saved passwords, cards and addresses above the keyboard for form fields.
              <div
                role="group"
                className="composer"
                style={{
                  minHeight: 52,
                  flex: 'none',
                  borderRadius: 26,
                  background: C.white,
                  border: `1px solid ${C.line}`,
                  boxShadow: SHADOW,
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: '5px 5px 5px 18px',
                  gap: 6,
                  boxSizing: 'border-box',
                }}
              >
                <label style={{ flex: 1, minWidth: 0, display: 'flex' }}>
                  <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{t('p.chat.placeholder')}</span>
                  <textarea
                    ref={input}
                    id="patient-message"
                    name="medovoz-message"
                    rows={1}
                    value={draft}
                    maxLength={1500}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={onKey}
                    placeholder={t('p.chat.placeholder')}
                    enterKeyHint="send"
                    inputMode="text"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="sentences"
                    spellCheck={false}
                    data-form-type="other"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    className="composer-field"
                    style={composerField}
                  />
                </label>
                {voice.state !== 'unsupported' && (
                  <button
                    type="button"
                    aria-label={t('p.chat.mic')}
                    disabled={busy}
                    onClick={voice.start}
                    style={{ ...composerButton, background: busy ? C.mist : C.green }}
                  >
                    <Mic {...icon(busy ? C.muted : C.white, 20)} />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={t('p.chat.send')}
                  disabled={busy || !draft.trim()}
                  onClick={submit}
                  style={{ ...composerButton, background: busy || !draft.trim() ? C.mist : C.green }}
                >
                  <ArrowUp {...icon(busy || !draft.trim() ? C.muted : C.white, 20)} />
                </button>
              </div>
            )
          )}
        </>
      )}
    </Screen>
  )
}

function RecordingBar({ elapsedMs, levels, onCancel, onStop }: { elapsedMs: number; levels: number[]; onCancel: () => void; onStop: () => void }) {
  const { t } = useTranslation()
  const bars = WAVE_BARS
  const padded = [...Array<number>(Math.max(0, bars - levels.length)).fill(0), ...levels]
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 8, flex: 'none' }}>
        <span className="typing-dot" style={{ width: 10, height: 10, borderRadius: 999, background: C.crit }} />
        <span style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{t('p.voice.recording')}</span>
      </div>
      <div
        style={{
          height: 64,
          flex: 'none',
          borderRadius: 999,
          background: C.white,
          border: `2px solid ${C.green}`,
          boxShadow: SHADOW,
          display: 'flex',
          alignItems: 'center',
          padding: '0 6px',
          gap: 8,
          boxSizing: 'border-box',
        }}
      >
        <button type="button" aria-label={t('p.voice.cancel')} onClick={onCancel} style={{ ...roundButton, border: 'none', background: C.mist }}>
          <X {...icon()} />
        </button>
        <div aria-hidden="true" style={{ flex: 1, minWidth: 0, height: 36, display: 'flex', alignItems: 'center', gap: 3, overflow: 'hidden' }}>
          {padded.map((v, i) => (
            <span key={i} style={{ flex: 'none', width: 3, height: 4 + Math.round(v * 28), borderRadius: 999, background: v > 0.02 ? C.greenMid : C.line, transition: 'height 70ms linear' }} />
          ))}
        </div>
        <span style={{ flex: 'none', fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{formatTimer(elapsedMs)}</span>
        <button type="button" aria-label={t('p.voice.stop')} onClick={onStop} style={{ ...roundButton, border: 'none', background: C.green }}>
          <Square {...icon(C.white, 18)} fill={C.white} />
        </button>
      </div>
    </>
  )
}

export function ConfirmScreen({
  summary,
  rating,
  qr,
  oath,
  submitting,
  errorText,
  onToggleOath,
  onEdit,
  onSubmit,
  onTerms,
}: {
  summary: string
  rating: Rating
  qr: QrInfo
  oath: boolean
  submitting: boolean
  errorText: string | null
  onToggleOath: () => void
  onEdit: () => void
  onSubmit: () => void
  onTerms: () => void
}) {
  const { t } = useTranslation()
  const canSend = oath && !submitting
  return (
    <Screen plain>
      <BackHeader onBack={onEdit} title={t('p.confirm.title')} />
      <div style={{ border: `1px solid ${C.line}`, borderRadius: 24, padding: 20, display: 'flex', flexDirection: 'column', gap: 16, flex: 'none' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>{t('p.confirm.label')}</span>
        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>{summary}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 12, borderTop: `1px solid ${C.line}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 15 }}>
            <span style={{ color: C.muted }}>{t('p.confirm.rating')}</span>
            <span style={{ fontWeight: 600 }}>{t(`patient.rating.${rating}`)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 15 }}>
            <span style={{ color: C.muted }}>{t('p.confirm.place')}</span>
            <span style={{ fontWeight: 600, textAlign: 'right' }}>{placeLine(qr)}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onEdit}
          disabled={submitting}
          style={{ alignSelf: 'flex-start', height: 48, display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, color: C.ink, background: 'transparent', border: 'none', padding: 0, fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'underline' }}
        >
          <Pencil {...icon(C.green, 18)} />
          {t('p.confirm.edit')}
        </button>
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flex: 'none' }}>
        <ShieldCheck {...icon(C.green, 20)} />
        <span style={{ fontSize: 15, color: C.muted }}>{t('p.confirm.privacy')}</span>
      </div>
      <button
        type="button"
        disabled
        style={{ flex: 'none', minHeight: 48, borderRadius: 16, border: `1px dashed ${C.line}`, background: 'transparent', color: C.muted, fontFamily: 'inherit', fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 14px', textAlign: 'left', cursor: 'not-allowed' }}
      >
        <span>{t('p.confirm.myid')}</span>
        <span style={{ height: 22, padding: '0 8px', borderRadius: 999, background: C.honeyLight, color: '#051F44', fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>{t('p.confirm.soon')}</span>
      </button>
      <div style={{ flex: 1 }} />
      <label htmlFor="oath" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 0', flex: 'none', fontSize: 17, lineHeight: 1.45, cursor: 'pointer' }}>
        <input id="oath" type="checkbox" checked={oath} onChange={onToggleOath} disabled={submitting} style={{ flex: 'none', width: 24, height: 24, margin: '1px 0 0', accentColor: C.green }} />
        <span>
          {t('p.confirm.oathA')}
          <a
            href="#terms"
            onClick={(e) => {
              e.preventDefault()
              onTerms()
            }}
            style={{ color: C.ink }}
          >
            {t('p.confirm.oathLink')}
          </a>
          {t('p.confirm.oathB')}
        </span>
      </label>
      {errorText && (
        <div role="alert" style={{ background: '#FBEADF', borderRadius: 16, padding: '12px 16px', fontSize: 15, flex: 'none' }}>
          {errorText}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 'none' }}>
        <button type="button" onClick={onEdit} disabled={submitting} style={secondaryButton}>
          {t('p.confirm.edit')}
        </button>
        <button type="button" onClick={onSubmit} disabled={!canSend} style={canSend ? primaryButton : disabledButton}>
          {submitting ? t('p.confirm.sending') : t('p.confirm.submit')}
        </button>
        {!oath && <span style={{ fontSize: 13, color: C.muted, textAlign: 'center' }}>{t('p.confirm.hint')}</span>}
      </div>
    </Screen>
  )
}

export function StatusTimeline({ status }: { status: MyFeedbackItem['status'] }) {
  const { t } = useTranslation()
  const step = { new: 0, in_progress: 1, resolved: 2 }[status]
  const pill = (i: number, label: string) => {
    if (i === 2 && step === 2)
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 40, padding: '0 16px', borderRadius: 999, background: C.green, color: C.ink, fontSize: 15, fontWeight: 600 }}>
          <Check {...icon(C.ink, 16)} />
          {label}
        </span>
      )
    if (i <= step && !(i === 1 && step === 1))
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 40, padding: '0 16px', borderRadius: 999, background: C.greenLight, fontSize: 15, fontWeight: 600 }}>
          <Check {...icon(C.green, 16)} />
          {label}
        </span>
      )
    if (i === step + 1 || (i === 1 && step === 1))
      return (
        <span
          style={{
            height: 40,
            padding: '0 16px',
            borderRadius: 999,
            background: 'repeating-linear-gradient(135deg, #E1E8DC 0px, #E1E8DC 2px, #FFFFFF 2px, #FFFFFF 8.5px)',
            border: `1px solid ${C.line}`,
            fontSize: 15,
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          <span style={{ background: 'rgba(255,255,255,0.92)', padding: '0 6px', borderRadius: 999 }}>{label}</span>
        </span>
      )
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', height: 40, padding: '0 16px', borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, color: C.muted, fontSize: 15, fontWeight: 600 }}>
        {label}
      </span>
    )
  }
  const line = <span style={{ width: 2, height: 12, marginLeft: 24, background: C.line }} />
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
      {pill(0, t('patient.status.new'))}
      {line}
      {pill(1, t('patient.status.in_progress'))}
      {line}
      {pill(2, t('patient.status.resolved'))}
    </div>
  )
}

export function DoneScreen({ reply, onMenu, onClose }: { reply: string; onMenu: () => void; onClose: () => void }) {
  const { t } = useTranslation()
  return (
    <Screen>
      <AppHeader onMenu={onMenu} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 16 }}>
        <NurseBee pose="tayyor" />
        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, lineHeight: 1.2 }}>{t('p.done.title')}</h1>
        <AiBubble avatar={<NurseBee pose="avatar" size={44} />}>{reply}</AiBubble>
      </div>
      <Glass style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>{t('p.done.status')}</span>
        <StatusTimeline status="new" />
      </Glass>
      <div style={{ flex: 1 }} />
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', background: C.honeyLight, borderRadius: 16, padding: 16, flex: 'none' }}>
        <span style={{ flex: 'none', width: 48, height: 48, borderRadius: 999, background: C.white, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <QrCode {...icon()} />
        </span>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{t('p.done.rescan')}</span>
      </div>
      <button type="button" onClick={onClose} style={secondaryButton}>
        {t('p.close')}
      </button>
    </Screen>
  )
}

function whenLabel(iso: string, t: (k: string) => string, lang: string): string {
  const d = new Date(iso)
  const now = new Date()
  const time = d.toLocaleTimeString(lang === 'en' ? 'en-GB' : lang === 'ru' ? 'ru-RU' : 'uz-UZ', { hour: '2-digit', minute: '2-digit' })
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()
  const yesterday = new Date(now.getTime() - 86400000)
  if (sameDay(d, now)) return `${t('p.mine.today')}, ${time}`
  if (sameDay(d, yesterday)) return `${t('p.mine.yesterday')}, ${time}`
  return `${d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ru-RU')}, ${time}`
}

function StatusBadge({ status }: { status: MyFeedbackItem['status'] }) {
  const { t } = useTranslation()
  const resolved = status === 'resolved'
  return (
    <span
      style={{
        flex: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        height: 32,
        padding: '0 12px',
        borderRadius: 999,
        background: resolved ? C.green : status === 'in_progress' ? C.honeyLight : C.greenLight,
        color: resolved ? C.white : C.ink,
        fontSize: 13,
        fontWeight: 600,
      }}
    >
      {status === 'in_progress' ? <Clock {...icon(C.ink, 14)} /> : <Check {...icon(resolved ? C.white : C.green, 14)} />}
      {t(`patient.status.${status}`)}
    </span>
  )
}

export function MyReviewsScreen({
  qr,
  items,
  remaining,
  canWrite,
  onMenu,
  onChange,
  onDelete,
  onNew,
}: {
  qr: QrInfo
  items: MyFeedbackItem[]
  remaining: number
  canWrite: boolean
  onMenu: () => void
  onChange: (item: MyFeedbackItem) => void
  onDelete: (id: string) => Promise<void>
  onNew: () => void
}) {
  const { t, i18n } = useTranslation()
  const [deleting, setDeleting] = useState<string | null>(null)
  const action = { ...chip, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0 16px' } as const
  return (
    <Screen>
      <AppHeader onMenu={onMenu} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, lineHeight: 1.2 }}>{t('p.mine.title')}</h1>
        <span style={{ fontSize: 15, color: C.muted }}>{placeLine(qr)}</span>
      </div>
      {items.length === 0 && <span style={{ fontSize: 17, color: C.muted }}>{t('p.mine.empty')}</span>}
      {items.map((item) => (
        <Glass key={item.id} style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: 13, color: C.muted, fontVariantNumeric: 'tabular-nums' }}>{whenLabel(item.createdAt, t, i18n.language)}</span>
            <StatusBadge status={item.status} />
          </div>
          <span style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.4 }}>{item.summary}</span>
          {item.hospitalReply ? (
            <div style={{ background: C.honeyLight, borderRadius: 16, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>{t('p.mine.reply')}</span>
              <span style={{ fontSize: 15, lineHeight: 1.45 }}>{item.hospitalReply}</span>
            </div>
          ) : (
            <span style={{ fontSize: 15, color: C.muted }}>{t('p.mine.noReply')}</span>
          )}
          {item.editable && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" style={action} onClick={() => onChange(item)}>
                <Pencil {...icon(C.ink, 18)} />
                {t('p.mine.change')}
              </button>
              <button type="button" style={action} onClick={() => setDeleting(item.id)}>
                <Trash2 {...icon(C.ink, 18)} />
                {t('p.mine.delete')}
              </button>
            </div>
          )}
        </Glass>
      ))}
      <div style={{ flex: 1 }} />
      {canWrite && remaining > 0 && (
        <>
          <span style={{ fontSize: 15, color: C.muted, textAlign: 'center' }}>{t('p.mine.remaining', { count: remaining })}</span>
          <button type="button" onClick={onNew} style={primaryButton}>
            {t('p.mine.newReview')}
          </button>
        </>
      )}
      {deleting && (
        <Sheet label={t('p.del.title')} onClose={() => setDeleting(null)}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('p.del.title')}</h2>
          <p style={{ margin: 0, fontSize: 17 }}>{t('p.del.body')}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              style={{ ...primaryButton, background: C.crit }}
              onClick={async () => {
                const id = deleting
                setDeleting(null)
                await onDelete(id)
              }}
            >
              {t('p.del.confirm')}
            </button>
            <button type="button" style={secondaryButton} onClick={() => setDeleting(null)}>
              {t('p.del.cancel')}
            </button>
          </div>
        </Sheet>
      )}
    </Screen>
  )
}

export function AnonSheet({ onClose, onTerms }: { onClose: () => void; onTerms: () => void }) {
  const { t } = useTranslation()
  const list = (prefix: string, n: number, good: boolean) => (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {Array.from({ length: n }, (_, i) => (
        <li key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.4 }}>
          {good ? <Check {...icon(C.green, 18)} /> : <X {...icon(C.crit, 18)} />}
          <span>{t(`${prefix}.${i + 1}`)}</span>
        </li>
      ))}
    </ul>
  )
  return (
    <Sheet label={t('p.anonSheet.title')} onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ width: 48, height: 48, flex: 'none', borderRadius: 999, background: C.greenLight, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <ShieldCheck {...icon(C.green)} />
        </span>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('p.anonSheet.title')}</h2>
      </div>
      <p style={{ margin: 0, fontSize: 17 }}>{t('p.anonSheet.body')}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
        <div style={{ borderRadius: 16, background: C.mist, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ fontSize: 15, fontWeight: 800 }}>{t('p.anonSheet.keep')}</span>
          {list('p.anonSheet.keepItems', 3, true)}
        </div>
        <div style={{ borderRadius: 16, background: C.mist, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ fontSize: 15, fontWeight: 800 }}>{t('p.anonSheet.dontKeep')}</span>
          {list('p.anonSheet.dontKeepItems', 4, false)}
        </div>
      </div>
      <button
        type="button"
        onClick={onTerms}
        style={{ alignSelf: 'flex-start', height: 48, background: 'transparent', border: 'none', padding: 0, fontFamily: 'inherit', fontSize: 15, fontWeight: 600, color: C.ink, textDecoration: 'underline', cursor: 'pointer' }}
      >
        {t('p.anonSheet.terms')}
      </button>
      <button type="button" style={primaryButton} onClick={onClose}>
        {t('p.anonSheet.ok')}
      </button>
    </Sheet>
  )
}

export function TermsScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation()
  return (
    <Screen>
      <BackHeader onBack={onBack} title={t('p.terms.title')} />
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: '#FBEADF', borderRadius: 16, padding: 16, flex: 'none' }}>
        <TriangleAlert {...icon('#B4432B')} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 17, fontWeight: 800 }}>{t('p.terms.emergencyTitle')}</span>
          <span style={{ fontSize: 15 }}>{t('p.terms.emergencyBody')}</span>
        </div>
      </div>
      <Glass style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 24 }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <section key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, lineHeight: 1.3 }}>{t(`p.terms.s.${i}.h`)}</h2>
            <p style={{ margin: 0, fontSize: 17 }}>{t(`p.terms.s.${i}.p`)}</p>
          </section>
        ))}
      </Glass>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', flex: 'none' }}>
        {(['privacy', 'terms', 'rules'] as const).map((k) => (
          <a key={k} href={`/legal/${k}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 15, fontWeight: 600, color: C.ink }}>
            {t(`w.legal.${k}`)}
          </a>
        ))}
      </div>
    </Screen>
  )
}

export function MenuScreen({
  onClose,
  onMine,
  onWhy,
  onTerms,
}: {
  onClose: () => void
  onMine: () => void
  onWhy: () => void
  onTerms: () => void
}) {
  const { t, i18n } = useTranslation()
  const row = (Icon: typeof Hospital, label: string, onClick: () => void, href?: string) => {
    const content = (
      <>
        <span style={{ flex: 'none', width: 40, height: 40, borderRadius: 999, background: C.mist, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon {...icon(C.ink, 20)} />
        </span>
        <span style={{ flex: 1, textAlign: 'left' }}>{label}</span>
        <ChevronRight {...icon(C.muted, 20)} />
      </>
    )
    const style = {
      height: 60,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      borderBottom: `1px solid ${C.line}`,
      fontSize: 20,
      fontWeight: 600,
      color: C.ink,
      textDecoration: 'none',
      background: 'transparent',
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      padding: 0,
      fontFamily: 'inherit',
      width: '100%',
      cursor: 'pointer',
    } as const
    return href ? (
      <a key={label} href={href} style={style}>
        {content}
      </a>
    ) : (
      <button key={label} type="button" onClick={onClick} style={style}>
        {content}
      </button>
    )
  }
  return (
    <Screen>
      <AppHeader onMenu={onClose} menuOpen />
      <nav aria-label={t('p.menu')} style={{ display: 'flex', flexDirection: 'column', gap: 24, flex: 1 }}>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 13, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.muted }}>{t('p.nav.lang')}</h2>
          <Select
            value={i18n.language}
            label={t('p.nav.lang')}
            block
            onChange={(v) => setLanguage(v as Lang)}
            options={LANGS.map((l) => ({ value: l, label: `${t(`p.langName.${l}`)} · ${l.toUpperCase()}`, icon: <Flag lang={l} /> }))}
            style={{ height: 52, width: '100%', boxSizing: 'border-box', padding: '0 14px', borderRadius: 14, border: `1px solid ${C.line}`, background: C.white, fontFamily: 'inherit', fontSize: 17, color: C.ink, display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', cursor: 'pointer' }}
          >
            {({ open, selected }) => (
              <>
                <Globe {...icon(C.ink, 20)} />
                <span style={{ flex: 1 }}>{selected?.label}</span>
                <ChevronDown {...icon(C.muted, 20)} className="sel-chevron" data-open={open} />
              </>
            )}
          </Select>
        </section>
        <div style={{ display: 'flex', flexDirection: 'column', borderTop: `1px solid ${C.line}` }}>
          {row(HeartPulse, t('p.nav.mine'), onMine)}
          {row(Hospital, t('p.nav.hospitals'), () => {}, '/hospitals')}
          {row(ShieldCheck, t('p.nav.whyAnon'), onWhy)}
          {row(FileText, t('p.nav.terms'), onTerms)}
          {row(LifeBuoy, t('p.nav.help'), onTerms)}
        </div>
      </nav>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 'none' }}>
        <span style={{ fontSize: 13, color: C.muted, textAlign: 'center' }}>{t('p.nav.foot')}</span>
      </div>
    </Screen>
  )
}

export function StateScreen({
  title,
  body,
  action,
  onAction,
  onMenu,
  children,
}: {
  title: string
  body: string
  action: string
  onAction: () => void
  onMenu?: () => void
  children?: ReactNode
}) {
  return (
    <Screen>
      <AppHeader onMenu={onMenu} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>
        <NurseBee pose="uzr" />
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600, lineHeight: 1.3 }}>{title}</h1>
        <p style={{ margin: 0, fontSize: 17 }}>{body}</p>
        {children}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 'none' }}>
        <button type="button" onClick={onAction} style={primaryButton}>
          {action}
        </button>
      </div>
    </Screen>
  )
}

export function NoMicScreen({ qr, onBack, onRetry, onText }: { qr: QrInfo; onBack: () => void; onRetry: () => void; onText: () => void }) {
  const { t } = useTranslation()
  return (
    <Screen>
      <BackHeader onBack={onBack} title={t('p.assistant')} subtitle={placeLine(qr)} anon />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>
        <NurseBee pose="uzr" />
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600, lineHeight: 1.3 }}>{t('p.state.micTitle')}</h1>
        <p style={{ margin: 0, fontSize: 17 }}>{t('p.state.micBody')}</p>
        <Glass style={{ padding: 16 }}>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1, 2, 3].map((i) => (
              <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 17, lineHeight: 1.4 }}>
                <span style={{ flex: 'none', width: 28, height: 28, borderRadius: 999, background: C.greenLight, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 800 }}>{i}</span>
                <span>{t(`p.state.micSteps.${i}`)}</span>
              </li>
            ))}
          </ol>
        </Glass>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 'none' }}>
        <button type="button" onClick={onRetry} style={primaryButton}>
          {t('p.state.micRetry')}
        </button>
        <button type="button" onClick={onText} style={secondaryButton}>
          {t('p.state.micText')}
        </button>
      </div>
    </Screen>
  )
}

export function LoadingScreen() {
  const { t } = useTranslation()
  const bar = (w: number | string, h: number, r = 8) => <span style={{ display: 'block', width: w, height: h, borderRadius: r, background: C.line, flex: 'none' }} />
  return (
    <Screen>
      <span role="status" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
        {t('p.state.loading')}
      </span>
      <div className="skeleton" style={{ display: 'contents' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 48, flex: 'none' }}>
          {bar(140, 32, 999)}
          {bar(48, 48, 999)}
        </div>
        <Glass style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
          {bar(48, 48, 999)}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {bar('60%', 16)}
            {bar('35%', 14)}
          </div>
        </Glass>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, paddingTop: 8 }}>
          {bar(96, 96, 16)}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {bar('100%', 16)}
            {bar('90%', 16)}
            {bar('55%', 16)}
          </div>
        </div>
        <div style={{ flex: 1 }} />
        <Glass style={{ padding: '20px 8px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <span style={{ marginLeft: 8 }}>{bar('70%', 14, 6)}</span>
          <div style={{ display: 'flex', gap: 4 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                {bar(56, 56, 999)}
                {bar(48, 12, 6)}
              </div>
            ))}
          </div>
        </Glass>
      </div>
    </Screen>
  )
}
