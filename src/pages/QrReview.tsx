import { useEffect, useRef, useState } from 'react'
import { Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { C, FONT } from '@/features/admin/ui'
import { swears } from '@/lib/swear'

type Step = 'stars' | 'text' | 'photo' | 'confirm' | null
type Line = { role: 'user' | 'ai'; content: string }

const MINE = 'sayro-my-reviews'

export default function QrReview() {
  const { t } = useTranslation()
  const { token = '' } = useParams()
  const [name, setName] = useState('')
  const [missing, setMissing] = useState(false)
  const [lines, setLines] = useState<Line[]>([])
  const [ask, setAsk] = useState<Step>('stars')
  const [rating, setRating] = useState(0)
  const [draft, setDraft] = useState('')
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  const photoRef = useRef('')

  useEffect(() => {
    let dead = false
    fetch(`/api/venues/${encodeURIComponent(token)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { hospital?: { name?: string }; name?: string }) => {
        if (dead) return
        setName(d.hospital?.name || d.name || token)
      })
      .catch(() => {
        if (!dead) setMissing(true)
      })
    return () => {
      dead = true
    }
  }, [token])

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight })
  }, [lines, ask])

  useEffect(() => {
    if (!name || started.current) return
    started.current = true
    void talk('start', { rating: 0, text: '', photo: false })
  }, [name])

  function sayFrom(step: Step) {
    if (step === 'stars') return t('pitch.qr.stars')
    if (step === 'text') return t('pitch.qr.text')
    if (step === 'photo') return t('pitch.qr.photoAsk')
    if (step === 'confirm') return t('pitch.qr.confirm')
    return t('pitch.qr.published')
  }

  async function talk(message: string, state: { rating: number; text: string; photo: boolean }) {
    if (message !== 'start' && swears(message)) {
      setNote(t('pitch.qr.swear'))
      return
    }
    setNote('')
    setBusy(true)
    const history = message === 'start' ? [] : [...lines, { role: 'user' as const, content: message }]
    if (message !== 'start') setLines(history)
    try {
      const res = await fetch('/api/review-chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          venue: name,
          message,
          messages: history.length ? history : [{ role: 'user', content: message }],
          rating: state.rating,
          text: state.text,
          photo: state.photo,
        }),
      })
      const data = (await res.json()) as { say?: string; ask?: Step; publish?: boolean; error?: string }
      if (data.error === 'language') {
        setNote(t('pitch.qr.swear'))
        setBusy(false)
        return
      }
      const step = data.ask ?? null
      const say = (data.say || '').trim() || sayFrom(data.publish ? null : step)
      setLines((cur) => [...cur, { role: 'ai', content: say }])
      setAsk(data.publish ? null : step)
      if (data.publish && state.rating >= 1 && state.text.trim()) await publish(state.rating, state.text)
    } catch {
      setLines((cur) => [...cur, { role: 'ai', content: sayFrom(ask) }])
    }
    setBusy(false)
  }

  async function publish(stars: number, summary: string) {
    setNote(t('pitch.qr.loc'))
    const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
      if (!navigator.geolocation) reject(new Error('no-geo'))
      else navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 })
    }).catch(() => null)
    if (!pos) {
      setLines((cur) => [...cur, { role: 'ai', content: t('pitch.qr.far') }])
      setAsk('confirm')
      return
    }
    const visit = await fetch(`/api/venues/${encodeURIComponent(token)}/visit`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
    })
    if (!visit.ok) {
      setLines((cur) => [...cur, { role: 'ai', content: t('pitch.qr.far') }])
      setAsk('confirm')
      return
    }
    const ticket = (await visit.json()) as { token?: string }
    const review = await fetch(`/api/venues/${encodeURIComponent(token)}/reviews`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ visitToken: ticket.token, rating: stars, category: 'visit', summary, photo: photoRef.current }),
    })
    if (!review.ok) {
      const err = (await review.json().catch(() => ({}))) as { error?: string }
      setLines((cur) => [...cur, { role: 'ai', content: err.error === 'language' ? t('pitch.qr.swear') : t('pitch.qr.far') }])
      setAsk('confirm')
      return
    }
    const saved = JSON.parse(localStorage.getItem(MINE) || '[]') as { slug: string; rating: number }[]
    saved.unshift({ slug: token, rating: stars })
    localStorage.setItem(MINE, JSON.stringify(saved.slice(0, 20)))
    setDone(true)
    setNote('')
    setLines((cur) => [...cur, { role: 'ai', content: t('pitch.qr.published') }])
  }

  if (missing)
    return (
      <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', fontFamily: FONT, background: '#fff', padding: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
          <h1 style={{ margin: 0, fontSize: 28 }}>{t('pitch.qr.missing')}</h1>
          <Link to="/places" style={{ color: C.ink, fontWeight: 700 }}>{t('w.page.back')}</Link>
        </div>
      </main>
    )

  return (
    <main style={{ minHeight: '100dvh', background: '#fff', color: C.ink, fontFamily: FONT, display: 'flex', flexDirection: 'column' }}>
      <header style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', borderBottom: `1px solid ${C.line}` }}>
        <Link to={`/h/${token}`} style={{ color: C.ink, fontWeight: 750, textDecoration: 'none' }}>Sayro</Link>
        <span style={{ fontSize: 14, color: C.muted }}>{name || t('common.loading')}</span>
      </header>
      <div ref={box} style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {!name && <div className="skeleton" style={{ height: 72, borderRadius: 16, background: '#F4F6FA' }} />}
        {lines.filter((l) => l.content).map((l, i) => (
          <p key={i} style={{ margin: 0, maxWidth: '86%', alignSelf: l.role === 'user' ? 'flex-end' : 'flex-start', padding: '10px 14px', borderRadius: 16, background: l.role === 'user' ? '#FFF4C4' : '#F4F6FA', border: `1px solid ${l.role === 'user' ? '#FDCC0D' : '#E3E8F0'}` }}>{l.content}</p>
        ))}
      </div>
      <div style={{ borderTop: `1px solid ${C.line}`, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {note && <span style={{ fontSize: 14, color: '#B42318' }}>{note}</span>}
        {ask === 'stars' && !done && (
          <div style={{ display: 'flex', gap: 8 }} aria-label={t('pitch.qr.stars')}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" disabled={busy} onClick={() => { setRating(n); void talk(`${n}`, { rating: n, text, photo: Boolean(photo) }) }} style={{ width: 48, height: 48, borderRadius: 12, border: `1px solid ${C.line}`, background: '#fff', cursor: 'pointer' }}>
                <Star size={22} color="#FDCC0D" fill={n <= rating ? '#FDCC0D' : 'transparent'} />
              </button>
            ))}
          </div>
        )}
        {ask === 'text' && !done && (
          <form onSubmit={(e) => { e.preventDefault(); const value = draft.trim(); if (!value) return; setText(value); setDraft(''); void talk(value, { rating, text: value, photo: Boolean(photo) }) }} style={{ display: 'flex', gap: 8 }}>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('pitch.qr.placeholder')} style={{ flex: 1, height: 48, borderRadius: 12, border: `1px solid ${C.line}`, padding: '0 12px', font: 'inherit' }} />
            <button type="submit" disabled={busy} style={{ height: 48, padding: '0 16px', border: 0, borderRadius: 12, background: '#FDCC0D', color: '#051F44', fontWeight: 700 }}>{t('pitch.dock.send')}</button>
          </form>
        )}
        {ask === 'photo' && !done && (
          <div style={{ display: 'flex', gap: 8 }}>
            <label style={{ height: 48, padding: '0 14px', borderRadius: 12, border: `1px solid ${C.line}`, display: 'inline-flex', alignItems: 'center', fontWeight: 650, cursor: 'pointer' }}>
              {t('pitch.qr.photo')}
              <input type="file" accept="image/*" hidden onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const reader = new FileReader()
                reader.onload = () => {
                  const url = typeof reader.result === 'string' ? reader.result : ''
                  photoRef.current = url
                  setPhoto(url)
                  void talk('photo added', { rating, text, photo: true })
                }
                reader.readAsDataURL(file)
              }} />
            </label>
            <button type="button" disabled={busy} onClick={() => void talk('skip photo', { rating, text, photo: false })} style={{ height: 48, padding: '0 14px', borderRadius: 12, border: `1px solid ${C.line}`, background: '#fff', fontWeight: 650 }}>{t('pitch.qr.skip')}</button>
          </div>
        )}
        {ask === 'confirm' && !done && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" disabled={busy} onClick={() => void talk('I am finished', { rating, text, photo: Boolean(photo) })} style={{ height: 48, padding: '0 16px', border: 0, borderRadius: 12, background: '#FDCC0D', color: '#051F44', fontWeight: 700 }}>{t('pitch.qr.yes')}</button>
            <button type="button" disabled={busy} onClick={() => void talk('not finished', { rating, text, photo: Boolean(photo) })} style={{ height: 48, padding: '0 16px', borderRadius: 12, border: `1px solid ${C.line}`, background: '#fff', fontWeight: 650 }}>{t('pitch.qr.no')}</button>
          </div>
        )}
      </div>
    </main>
  )
}
