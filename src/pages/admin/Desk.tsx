import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { LogoLockup } from '@/components/LogoLockup'
import { FONT } from '@/features/admin/ui'

type Venue = {
  slug: string
  name: string
  district: string
  trust: number
  realityGap: number
  crowd: string
  pool: string
  parking: string
  kitchen: string
  priceUzs: number
  count: number
  rating: number
  photo: string
}

type Review = { slug: string; rating: number; summary: string; day: string }

type Board = { username: string; venues: Venue[]; reviews: Review[] }

export default function Desk() {
  const [board, setBoard] = useState<Board | null>(null)
  const [denied, setDenied] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let dead = false
    fetch('/api/admin/board')
      .then(async (res) => {
        if (res.status === 401) {
          if (!dead) setDenied(true)
          return
        }
        if (!res.ok) throw new Error(String(res.status))
        const body = (await res.json()) as Board
        if (!dead) setBoard(body)
      })
      .catch(() => {
        if (!dead) setFailed(true)
      })
    return () => {
      dead = true
    }
  }, [])

  if (denied) return <Navigate to="/login?role=staff" replace />

  const logout = async () => {
    await fetch('/api/auth/staff/logout', { method: 'POST' })
    setDenied(true)
  }

  const names = new Map((board?.venues ?? []).map((v) => [v.slug, v.name]))

  return (
    <main style={{ minHeight: '100dvh', background: '#fff', color: '#111', fontFamily: FONT }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '18px 24px', borderBottom: '1px solid #E6EAF2' }}>
        <LogoLockup mark={32} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 14, color: '#5C6B82' }}>{board?.username || 'Venue desk'}</span>
          <button type="button" onClick={() => void logout()} style={{ height: 40, padding: '0 14px', borderRadius: 12, border: '1px solid #111', background: '#fff', font: 'inherit', fontWeight: 650, cursor: 'pointer' }}>
            Log out
          </button>
        </div>
      </header>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px 64px', display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 32, letterSpacing: '-0.03em' }}>Venue desk</h1>
          <p style={{ margin: '8px 0 0', color: '#5C6B82' }}>Live places and reviews from the database.</p>
        </div>
        {failed && <p style={{ color: '#B42318', fontWeight: 650 }}>Could not load the desk.</p>}
        {!board && !failed && <p style={{ color: '#5C6B82' }}>Loading the venues.</p>}
        {board && (
          <>
            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              {board.venues.map((v) => (
                <article key={v.slug} style={{ border: '1px solid #E6EAF2', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <img src={v.photo} alt="" style={{ width: '100%', height: 120, objectFit: 'cover', background: '#F4F6FA' }} />
                  <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <strong>{v.name}</strong>
                    <span style={{ color: '#5C6B82', fontSize: 14 }}>{v.district}</span>
                    <span style={{ fontSize: 14 }}>Trust {(v.trust / 10).toFixed(1)} / 10 · gap {v.realityGap}</span>
                    <span style={{ fontSize: 14 }}>Pool {v.pool} · crowd {v.crowd} · kitchen {v.kitchen}</span>
                    <span style={{ fontSize: 14 }}>{v.count} reviews · {(v.priceUzs / 1000).toFixed(0)}k UZS</span>
                  </div>
                </article>
              ))}
            </section>
            <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>Latest reviews</h2>
              {board.reviews.length === 0 && <p style={{ color: '#5C6B82' }}>No reviews yet.</p>}
              {board.reviews.map((r, i) => (
                <article key={`${r.slug}-${i}`} style={{ border: '1px solid #E6EAF2', borderRadius: 14, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 13, color: '#5C6B82' }}>{names.get(r.slug) || r.slug} · {r.day} · {r.rating}/5</span>
                  <span>{r.summary}</span>
                </article>
              ))}
            </section>
          </>
        )}
      </div>
    </main>
  )
}
