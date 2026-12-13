import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { C, glass } from '@/features/admin/ui'

type Me = { name: string; email: string; picture: string }
type Mine = { slug: string; rating: number }

export default function Profile() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [me, setMe] = useState<Me | null>(null)
  const [places, setPlaces] = useState<number | null>(null)
  const [mine, setMine] = useState<Mine[]>([])

  useEffect(() => {
    let dead = false
    void fetch('/api/auth/me').then(async (res) => {
      if (!res.ok) {
        navigate('/login', { replace: true })
        return
      }
      const body = (await res.json()) as Me
      if (!dead) setMe(body)
    })
    void fetch('/api/places')
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: unknown[]) => {
        if (!dead) setPlaces(Array.isArray(rows) ? rows.length : 0)
      })
      .catch(() => {
        if (!dead) setPlaces(0)
      })
    try {
      const saved = JSON.parse(localStorage.getItem('sayro-my-reviews') || '[]') as Mine[]
      setMine(Array.isArray(saved) ? saved : [])
    } catch {
      setMine([])
    }
    return () => {
      dead = true
    }
  }, [navigate])

  const avg = mine.length ? (mine.reduce((s, r) => s + r.rating, 0) / mine.length).toFixed(1) : '0'

  if (!me)
    return (
      <section style={{ display: 'grid', gap: 16 }}>
        <div className="skeleton" style={{ height: 88, borderRadius: 20, background: '#F4F6FA' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 96, borderRadius: 16, background: '#F4F6FA' }} />)}
        </div>
      </section>
    )

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {me.picture ? (
          <img src={me.picture} alt="" width={72} height={72} style={{ width: 72, height: 72, borderRadius: 999, objectFit: 'cover' }} />
        ) : (
          <span style={{ width: 72, height: 72, borderRadius: 999, background: '#FDCC0D', color: '#051F44', display: 'grid', placeItems: 'center', fontSize: 28, fontWeight: 750 }}>{(me.name || me.email || '?').slice(0, 1)}</span>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <h1 style={{ margin: 0, fontSize: 36, fontWeight: 600, letterSpacing: '-0.03em' }}>{me.name || me.email}</h1>
          <span style={{ color: C.muted }}>{me.email}</span>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
        <Stat n={places === null ? '–' : String(places)} label={t('pitch.profile.places')} />
        <Stat n={String(mine.length)} label={t('pitch.profile.reviews')} />
        <Stat n={avg} label={t('pitch.profile.avg')} />
      </div>
      <div style={{ ...glass, padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 18 }}>{t('pitch.profile.recent')}</h2>
        {mine.length === 0 && <span style={{ color: C.muted }}>{t('pitch.profile.empty')}</span>}
        {mine.map((row, i) => (
          <Link key={`${row.slug}-${i}`} to={`/h/${row.slug}`} style={{ color: C.ink, textDecoration: 'none', display: 'flex', justifyContent: 'space-between', gap: 12, padding: '8px 0', borderTop: i ? `1px solid ${C.line}` : 'none' }}>
            <span>{row.slug}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{row.rating}/5</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <div style={{ ...glass, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontSize: 36, fontWeight: 560, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{n}</span>
      <span style={{ fontSize: 14, color: C.muted }}>{label}</span>
    </div>
  )
}
