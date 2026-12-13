import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Lock, MapPin, Mic, Send, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams, useSearchParams } from 'react-router'
import { LogoLockup } from '@/components/LogoLockup'
import { C, FONT } from '@/features/admin/ui'
import { formatTimer } from '@/features/patient/voice'
import { useVoiceRecorder } from '@/features/patient/useVoiceRecorder'
import { codeIsLive } from '@/lib/liveQr'
import { swears } from '@/lib/swear'

type Step = 'stars' | 'text' | 'confirm' | null
type Line = { role: 'ai' | 'user' | 'voice'; content: string; secs?: number }

const MINE = 'sayro-my-reviews'
const opened = new Set<string>()

export default function QrReview() {
  const { t, i18n } = useTranslation()
  const { token = '' } = useParams()
  const [params] = useSearchParams()
  const [expired] = useState(() => {
    const stamp = params.get('k') || ''
    return stamp !== '' && !codeIsLive(stamp)
  })
  const [name, setName] = useState('')
  const [where, setWhere] = useState('')
  const [missing, setMissing] = useState(false)
  const [lines, setLines] = useState<Line[]>([])
  const [ask, setAsk] = useState<Step>('stars')
  const [rating, setRating] = useState(0)
  const [draft, setDraft] = useState('')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)
  const [loc, setLoc] = useState<'off' | 'checking' | 'checked'>('off')
  const box = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  const visitRef = useRef('')
  const holding = useRef(false)
  const voice = useVoiceRecorder()

  useEffect(() => {
    if (expired) return
    let dead = false
    fetch(`/api/venues/${encodeURIComponent(token)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { hospital?: { name?: string }; name?: string; district?: string }) => {
        if (dead) return
        setName(d.hospital?.name || d.name || token)
        setWhere(d.district || d.hospital?.name || d.name || '')
      })
      .catch(() => {
        if (!dead) setMissing(true)
      })
    return () => {
      dead = true
    }
  }, [token, expired])

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' })
  }, [lines, ask, loc, voice.state])

  useEffect(() => {
    if (expired || !name || started.current || opened.has(token)) return
    started.current = true
    opened.add(token)
    void talk('start', { rating: 0, text: '' }, false)
  }, [name])

  function noteCount(extra: string) {
    const saidAlready = lines.filter((line) => (line.role === 'user' || line.role === 'voice') && isDetail(line.content)).length
    return saidAlready + (isDetail(extra) ? 1 : 0)
  }

  async function talk(message: string, state: { rating: number; text: string }, showUser: boolean) {
    if (showUser && swears(message)) {
      setNote(t('pitch.qr.swear'))
      return
    }
    setNote('')
    setBusy(true)
    const prior = lines.map((line) => ({ role: line.role === 'ai' ? 'ai' as const : 'user' as const, content: line.content }))
    const last = prior[prior.length - 1]
    const messages = last?.content === message ? prior : [...prior, { role: 'user' as const, content: message }]
    if (showUser) setLines((cur) => [...cur, { role: 'user', content: message }])
    const notes = noteCount(message)
    const finish = notes >= 2 && state.text.trim().length > 0
    try {
      const res = await fetch('/api/review-chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          venue: name,
          message,
          messages,
          rating: state.rating,
          text: state.text,
          photo: false,
        }),
      })
      const data = (await res.json()) as { say?: string; ask?: string; error?: string }
      if (data.error === 'language') {
        setNote(t('pitch.qr.swear'))
        setBusy(false)
        return
      }
      const raw = (data.say || '').trim()
      const say = /welcome|how would you rate/i.test(raw) ? '' : raw
      const ready = finish
      const line = say || (state.rating >= 1 && !ready && isDetail(message) ? t('pitch.qr.follow') : '')
      if (line) setLines((cur) => (cur.some((item) => item.role === 'ai' && item.content === line) ? cur : [...cur, { role: 'ai', content: line }]))
      setAsk(ready ? 'confirm' : state.rating >= 1 ? 'text' : 'stars')
    } catch {
      setAsk(finish ? 'confirm' : state.rating >= 1 ? 'text' : 'stars')
    }
    setBusy(false)
  }

  function showLocation() {
    setLoc('checking')
    window.setTimeout(() => setLoc('checked'), 700)
    if (visitRef.current) return
    void fetch(`/api/venues/${encodeURIComponent(token)}/visit`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ demo: true }),
    })
      .then(async (res) => {
        if (!res.ok) return
        const body = (await res.json()) as { token?: string }
        visitRef.current = body.token || ''
      })
      .catch(() => undefined)
  }

  async function rate(n: number) {
    setRating(n)
    setAsk('text')
    showLocation()
    await talk(`I give this a ${n} out of 5`, { rating: n, text }, false)
  }

  async function said(value: string, secs?: number) {
    const clean = value.trim()
    if (!clean) return
    if (swears(clean)) {
      setNote(t('pitch.qr.swear'))
      return
    }
    const next = text.trim() ? `${text.trim()} ${clean}` : clean
    setText(next)
    setDraft('')
    if (secs) setLines((cur) => [...cur, { role: 'voice', content: clean, secs }])
    await talk(clean, { rating, text: next }, !secs)
  }

  async function pressMic(e: React.PointerEvent<HTMLButtonElement>) {
    e.preventDefault()
    holding.current = true
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* the button can still receive pointerup */
    }
    await voice.start()
    if (!holding.current) voice.cancel()
  }

  async function releaseMic() {
    if (!holding.current) return
    holding.current = false
    if (voice.state !== 'recording') return
    const secs = Math.max(1, Math.round((voice.elapsedMs || 1000) / 1000))
    const blob = await voice.stop()
    if (!blob) {
      setNote(t('pitch.qr.voice'))
      return
    }
    const form = new FormData()
    form.append('audio', blob, 'voice.webm')
    form.append('lang', i18n.language.slice(0, 2))
    setBusy(true)
    try {
      const res = await fetch('/api/stt', { method: 'POST', body: form })
      const data = (await res.json()) as { text?: string }
      setBusy(false)
      if (data.text) await said(data.text, secs)
      else setNote(t('pitch.qr.text'))
    } catch {
      setBusy(false)
      setNote(t('pitch.qr.text'))
    }
  }

  async function publish() {
    if (!text.trim() || rating < 1 || done) return
    setBusy(true)
    if (!visitRef.current) {
      const res = await fetch(`/api/venues/${encodeURIComponent(token)}/visit`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ demo: true }),
      })
      if (res.ok) {
        const body = (await res.json()) as { token?: string }
        visitRef.current = body.token || ''
      }
    }
    const review = await fetch(`/api/venues/${encodeURIComponent(token)}/reviews`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ visitToken: visitRef.current, rating, category: 'visit', summary: text.trim() }),
    })
    setBusy(false)
    if (!review.ok) {
      const err = (await review.json().catch(() => ({}))) as { error?: string }
      setNote(err.error === 'language' ? t('pitch.qr.swear') : t('pitch.qr.far'))
      return
    }
    const saved = JSON.parse(localStorage.getItem(MINE) || '[]') as { slug: string; rating: number }[]
    saved.unshift({ slug: token, rating })
    localStorage.setItem(MINE, JSON.stringify(saved.slice(0, 20)))
    setDone(true)
    setNote('')
  }

  if (expired)
    return (
      <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', fontFamily: FONT, background: '#fff', padding: 24, textAlign: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
          <strong style={{ fontSize: 22 }}>{t('pitch.qr.expired')}</strong>
          <Link to="/" style={{ color: C.ink, fontWeight: 700 }}>{t('w.page.back')}</Link>
        </div>
      </main>
    )

  if (missing)
    return (
      <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', fontFamily: FONT, background: '#fff', padding: 24 }}>
        <Link to="/places" style={{ color: C.ink, fontWeight: 700 }}>{t('w.page.back')}</Link>
      </main>
    )

  const ready = ask === 'confirm' && rating > 0 && text.trim().length > 0 && !done

  return (
    <main style={{ minHeight: '100dvh', background: '#fff', color: '#111', fontFamily: FONT, display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '14px 16px 8px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to={`/h/${token}`} style={{ textDecoration: 'none' }}><LogoLockup mark={28} /></Link>
          <span style={{ width: 36, height: 36, borderRadius: 999, border: `1px solid ${C.line}`, display: 'grid', placeItems: 'center' }}>
            <Lock size={16} />
          </span>
        </div>
        <span style={{ fontSize: 14, color: '#8A96AB' }}>{where || name} · {t('pitch.qr.today')}</span>
      </header>
      <div ref={box} style={{ flex: 1, overflowY: 'auto', padding: '8px 16px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {lines.map((line, i) => line.role === 'voice' ? (
          <div key={i} style={{ alignSelf: 'flex-start', maxWidth: '92%', background: '#FFF4C4', borderRadius: 18, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 36, height: 36, borderRadius: 999, background: '#FDCC0D', display: 'grid', placeItems: 'center' }}><Mic size={16} /></span>
              <Wave />
              <span style={{ marginLeft: 'auto', fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{formatTimer((line.secs || 1) * 1000)}</span>
            </span>
            <span style={{ fontSize: 16, lineHeight: 1.4 }}>{line.content}</span>
          </div>
        ) : (
          <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-end', alignSelf: line.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '88%', minWidth: 0 }}>
            {line.role === 'ai' && <span style={{ width: 28, height: 28, borderRadius: 999, background: '#F4F6FA', color: '#8A96AB', display: 'grid', placeItems: 'center', flex: 'none' }}><UserRound size={14} /></span>}
            <p style={{ margin: 0, minWidth: 0, padding: '12px 14px', borderRadius: 18, lineHeight: 1.4, background: line.role === 'user' ? '#FFF4C4' : '#F7F8FB', border: '1px solid #EEF1F6' }}>{line.content}</p>
          </div>
        ))}
        {loc !== 'off' && (
          <span style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 999, background: '#F7F8FB', fontSize: 14, fontWeight: 650 }}>
            {loc === 'checking' ? <span className="typing-dot" /> : <MapPin size={14} />}
            {loc === 'checking' ? t('pitch.qr.loc') : t('pitch.qr.locDone')}
            {loc === 'checked' && <Check size={14} />}
          </span>
        )}
        {busy && ask === 'stars' && (
          <span className="typing"><i className="typing-dot" /><i className="typing-dot" /><i className="typing-dot" /></span>
        )}
        {ready && (
          <>
            <article style={{ border: '1px solid #E6EAF2', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 13, color: '#8A96AB' }}>{t('pitch.qr.verified')}</span>
              <strong style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.35 }}>{name}: {text}</strong>
            </article>
            <SlideConfirm label={t('pitch.qr.slide')} disabled={busy || done} onConfirm={() => void publish()} />
          </>
        )}
        {done && <span style={{ fontWeight: 700 }}>{t('pitch.qr.published')}</span>}
        {note && <span style={{ color: '#B42318', fontSize: 14 }}>{note}</span>}
      </div>
      {!done && ask === 'stars' && (
        <div style={{ width: '100%', boxSizing: 'border-box', display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 8, padding: '12px 20px calc(16px + env(safe-area-inset-bottom))' }}>
          {([1, 2, 3, 4, 5] as const).map((n) => (
            <button key={n} type="button" disabled={busy || loc === 'checking'} onClick={() => void rate(n)} aria-label={String(n)} style={{ width: '100%', aspectRatio: '1', maxHeight: 64, margin: '0 auto', padding: 0, borderRadius: 16, border: rating === n ? '2px solid #111' : '1px solid #E6EAF2', background: '#fff', display: 'grid', placeItems: 'center' }}>
              <Face mood={n} />
            </button>
          ))}
        </div>
      )}
      {!done && (ask === 'text' || ask === 'confirm') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 12px calc(12px + env(safe-area-inset-bottom))' }}>
          <button
            type="button"
            aria-label={t('pitch.qr.record')}
            onPointerDown={(e) => void pressMic(e)}
            onPointerUp={() => void releaseMic()}
            onPointerCancel={() => void releaseMic()}
            onContextMenu={(e) => e.preventDefault()}
            style={{ height: 52, border: 0, borderRadius: 999, background: voice.state === 'recording' ? '#FDCC0D' : '#111', color: voice.state === 'recording' ? '#111' : '#fff', font: 'inherit', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, touchAction: 'none', cursor: 'pointer' }}
          >
            <Mic size={18} />
            {voice.state === 'recording' ? <><Wave live={voice.levels} /> <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatTimer(voice.elapsedMs)}</span></> : t('pitch.qr.record')}
          </button>
          <form className="ask-bar" onSubmit={(e) => { e.preventDefault(); void said(draft) }} style={{ display: 'flex', height: 52, alignItems: 'center', borderRadius: 999, background: '#fff', border: '1px solid #E6E6E6' }}>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('pitch.qr.placeholder')} style={{ flex: 1, minWidth: 0, height: 40, marginLeft: 16, border: 0, outline: 'none', background: 'transparent', font: 'inherit', fontSize: 15 }} />
            <button type="submit" disabled={busy || !draft.trim()} aria-label={t('pitch.dock.send')} style={{ width: 38, height: 38, marginRight: 7, border: 0, borderRadius: 999, background: draft.trim() ? '#FDCC0D' : '#F4F6FA', color: '#111', display: 'grid', placeItems: 'center', flex: 'none' }}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </main>
  )
}

function SlideConfirm({ label, disabled, onConfirm }: { label: string; disabled?: boolean; onConfirm: () => void }) {
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef(false)
  const [x, setX] = useState(0)
  const max = () => Math.max(0, (track.current?.clientWidth ?? 0) - 56)

  function at(clientX: number) {
    const rect = track.current?.getBoundingClientRect()
    if (!rect) return 0
    return Math.min(Math.max(0, clientX - rect.left - 28), max())
  }

  return (
    <div
      ref={track}
      style={{ position: 'relative', height: 56, borderRadius: 999, background: '#111', overflow: 'hidden', touchAction: 'none', userSelect: 'none' }}
      onPointerDown={(e) => {
        if (disabled) return
        drag.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        setX(at(e.clientX))
      }}
      onPointerMove={(e) => {
        if (!drag.current) return
        const next = at(e.clientX)
        setX(next)
        if (next >= max() - 6) {
          drag.current = false
          setX(0)
          onConfirm()
        }
      }}
      onPointerUp={() => {
        drag.current = false
        setX(0)
      }}
      onPointerCancel={() => {
        drag.current = false
        setX(0)
      }}
    >
      <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#C8C8C8', fontWeight: 650, fontSize: 15, pointerEvents: 'none' }}>{label}</span>
      <span style={{ position: 'absolute', left: 6 + x, top: 6, width: 44, height: 44, borderRadius: 999, background: '#FDCC0D', color: '#111', display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
        <ArrowRight size={18} strokeWidth={2.4} />
      </span>
    </div>
  )
}

function isDetail(content: string) {
  return content !== 'start' && !content.startsWith('I give this')
}

function Face({ mood }: { mood: 1 | 2 | 3 | 4 | 5 }) {
  const color = mood >= 4 ? '#1B7A3A' : mood === 3 ? '#8A96AB' : '#B42318'
  const mouth = mood === 1 ? 'M8 17 Q12 13 16 17' : mood === 2 ? 'M8 16 Q12 14 16 16' : mood === 3 ? 'M8 15 H16' : 'M8 14 Q12 18 16 14'
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill={mood === 5 ? '#E5F6EA' : '#fff'} stroke={color} strokeWidth="1.6" />
      <circle cx="9" cy="10" r="1" fill={color} />
      <circle cx="15" cy="10" r="1" fill={color} />
      <path d={mouth} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      {mood === 5 && <path d="M18 4 L18.6 5.6 L20.2 6.2 L18.6 6.8 L18 8.4 L17.4 6.8 L15.8 6.2 L17.4 5.6 Z" fill="#1B7A3A" />}
    </svg>
  )
}

function Wave({ live }: { live?: number[] }) {
  const bars = live && live.length ? live.slice(-16) : [0.3, 0.6, 0.9, 0.5, 0.8, 0.4, 0.7, 1, 0.6, 0.35, 0.75, 0.45, 0.85, 0.5, 0.65, 0.4]
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, height: 22 }}>
      {bars.map((n, i) => <i key={i} style={{ width: 3, height: 6 + n * 16, borderRadius: 2, background: '#111', display: 'block' }} />)}
    </span>
  )
}
