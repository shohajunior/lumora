import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { C, glass } from '@/features/admin/ui'

const yellow = {
  height: 48,
  border: 'none',
  borderRadius: 12,
  background: '#FDCC0D',
  color: '#111',
  fontFamily: 'inherit',
  fontSize: 16,
  fontWeight: 700,
  cursor: 'pointer',
} as const

const field = {
  height: 48,
  borderRadius: 12,
  border: '1px solid #E6E6E6',
  padding: '0 14px',
  fontFamily: 'inherit',
  fontSize: 16,
  color: '#111',
  width: '100%',
  boxSizing: 'border-box' as const,
}

type VenueCard = {
  slug: string
  name: string
  photo?: string
  trust?: number
  realityGap?: number
  crowd?: string
  priceUzs?: number
}

async function shrink(file: File) {
  const url = URL.createObjectURL(file)
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('photo'))
      el.src = url
    })
    const scale = Math.min(1, 640 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.6)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function AskSayro() {
  const { t } = useTranslation()
  const [message, setMessage] = useState('Weekend at Charvak with 2 kids, not crowded, under 1.5 M')
  const [busy, setBusy] = useState(false)
  const [reply, setReply] = useState('')
  const [venues, setVenues] = useState<VenueCard[]>([])
  const [error, setError] = useState('')

  const send = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      const body = (await res.json()) as { reply?: string; venues?: VenueCard[] }
      if (!res.ok || !body.reply) throw new Error('fail')
      setReply(body.reply)
      setVenues(body.venues ?? [])
    } catch {
      setError(t('w.flow.fail'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section id="ask" className="reveal" style={{ ...glass, padding: 'clamp(20px, 4vw, 32px)', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h2 style={{ margin: 0, fontSize: 28, fontWeight: 650, letterSpacing: '-0.03em' }}>{t('w.flow.ask')}</h2>
      <form onSubmit={(e) => void send(e)} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <input value={message} onChange={(e) => setMessage(e.target.value)} aria-label={t('w.flow.ask')} placeholder={t('w.flow.placeholder')} style={{ ...field, flex: '1 1 240px' }} />
        <button type="submit" disabled={busy} style={{ ...yellow, padding: '0 22px' }}>{busy ? t('w.flow.working') : t('w.flow.send')}</button>
      </form>
      {error && <span role="alert" style={{ fontWeight: 600 }}>{error}</span>}
      {reply && <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>{reply}</p>}
      {venues.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {venues.map((v) => (
            <Link key={v.slug} to={`/h/${v.slug}`} style={{ ...glass, textDecoration: 'none', color: C.ink, overflow: 'hidden' }}>
              {v.photo && <img src={v.photo} alt="" style={{ width: '100%', height: 120, objectFit: 'cover', display: 'block' }} />}
              <span style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 14 }}>
                <strong>{v.name}</strong>
                <span style={{ fontSize: 14, color: C.muted }}>
                  {t('w.trust')} {typeof v.trust === 'number' ? (v.trust / 10).toFixed(1) : '–'}/10 · {t('w.gap')} {v.realityGap ?? '–'}%
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
      <Link to="/compare" style={{ fontWeight: 700, color: C.ink }}>{t('w.flow.compare')}</Link>
    </section>
  )
}

export function BookBox({ slug }: { slug: string }) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [day, setDay] = useState('2026-12-20')
  const [party, setParty] = useState(2)
  const [busy, setBusy] = useState(false)
  const [guarantee, setGuarantee] = useState('')
  const [error, setError] = useState('')

  const send = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setGuarantee('')
    try {
      const res = await fetch(`/api/venues/${slug}/book`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ guestName: name, day, party }),
      })
      const body = (await res.json()) as { guarantee?: string }
      if (!res.ok || !body.guarantee) throw new Error('fail')
      setGuarantee(body.guarantee)
    } catch {
      setError(t('w.flow.fail'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={(e) => void send(e)} style={{ ...glass, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ margin: 0, fontSize: 22, fontWeight: 650 }}>{t('w.flow.book')}</h2>
      <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontWeight: 600 }}>{t('w.flow.name')}</span>
        <input required value={name} onChange={(e) => setName(e.target.value)} style={field} />
      </label>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: '1 1 160px' }}>
          <span style={{ fontWeight: 600 }}>{t('w.flow.day')}</span>
          <input required type="date" value={day} onChange={(e) => setDay(e.target.value)} style={field} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, width: 120 }}>
          <span style={{ fontWeight: 600 }}>{t('w.flow.party')}</span>
          <input required type="number" min={1} max={12} value={party} onChange={(e) => setParty(Number(e.target.value))} style={field} />
        </label>
      </div>
      <button type="submit" disabled={busy} style={yellow}>{busy ? t('w.flow.working') : t('w.flow.hold')}</button>
      {error && <span role="alert" style={{ fontWeight: 600 }}>{error}</span>}
      {guarantee && <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45 }}>{guarantee}</p>}
    </form>
  )
}

export function VisitBox({ slug }: { slug: string }) {
  const { t } = useTranslation()
  const [token, setToken] = useState('')
  const [demo, setDemo] = useState(false)
  const [photo, setPhoto] = useState('')
  const [rating, setRating] = useState(4)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  const [error, setError] = useState('')

  const locate = async (asDemo: boolean) => {
    setBusy(true)
    setError('')
    let lat: number | undefined
    let lng: number | undefined
    if (!asDemo && navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 8000 })
        })
        lat = pos.coords.latitude
        lng = pos.coords.longitude
      } catch {
        asDemo = true
      }
    }
    try {
      const res = await fetch(`/api/venues/${slug}/visit`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ demo: asDemo, lat, lng }),
      })
      const body = (await res.json()) as { token?: string; demo?: boolean; error?: string }
      if (!res.ok || !body.token) {
        if (!asDemo) return locate(true)
        throw new Error('fail')
      }
      setToken(body.token)
      setDemo(Boolean(body.demo))
    } catch {
      setError(t('w.flow.fail'))
    } finally {
      setBusy(false)
    }
  }

  const post = async (e: FormEvent) => {
    e.preventDefault()
    if (!token) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`/api/venues/${slug}/reviews`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ visitToken: token, rating, category: 'pool', summary: note, photo }),
      })
      if (!res.ok) throw new Error('fail')
      setDone(t('w.flow.posted'))
    } catch {
      setError(t('w.flow.fail'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={(e) => void post(e)} style={{ ...glass, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ margin: 0, fontSize: 22, fontWeight: 650 }}>{t('w.flow.here')}</h2>
      {!token ? (
        <button type="button" disabled={busy} onClick={() => void locate(false)} style={yellow}>
          {busy ? t('w.flow.working') : t('w.flow.loc')}
        </button>
      ) : (
        <>
          <span style={{ fontWeight: 700 }}>{demo ? t('w.flow.locDemo') : t('w.flow.locOk')}</span>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontWeight: 600 }}>{t('w.flow.photo')}</span>
            <input
              required
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void shrink(file).then(setPhoto).catch(() => setError(t('w.flow.fail')))
              }}
            />
          </label>
          {photo && <img src={photo} alt="" style={{ width: 160, height: 120, objectFit: 'cover', borderRadius: 12 }} />}
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontWeight: 600 }}>{t('w.flow.rate')}</span>
            <input type="number" min={1} max={5} value={rating} onChange={(e) => setRating(Number(e.target.value))} style={field} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontWeight: 600 }}>{t('w.flow.note')}</span>
            <input required value={note} onChange={(e) => setNote(e.target.value)} style={field} />
          </label>
          <button type="submit" disabled={busy || !photo} style={yellow}>{busy ? t('w.flow.working') : t('w.flow.post')}</button>
        </>
      )}
      {error && <span role="alert" style={{ fontWeight: 600 }}>{error}</span>}
      {done && <p style={{ margin: 0, fontWeight: 700 }}>{done}</p>}
    </form>
  )
}
