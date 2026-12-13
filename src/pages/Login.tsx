import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { LogoLockup } from '@/components/LogoLockup'
import { NurseBee } from '@/components/mascot/NurseBee'
import { FONT } from '@/features/admin/ui'
import { AdminLang } from '@/pages/admin/AdminShell'

const ink = '#111111'
const muted = '#6B6B6B'
const line = '#E6E6E6'
const yellow = '#FDCC0D'

const field: CSSProperties = {
  height: 48,
  borderRadius: 12,
  border: `1px solid ${line}`,
  background: '#fff',
  padding: '0 14px',
  fontFamily: 'inherit',
  fontSize: 16,
  color: ink,
  boxSizing: 'border-box',
  width: '100%',
  outline: 'none',
}

const label: CSSProperties = { fontSize: 14, fontWeight: 600, color: ink }

const yellowBtn: CSSProperties = {
  height: 48,
  width: '100%',
  borderRadius: 12,
  border: 'none',
  background: yellow,
  color: ink,
  fontFamily: 'inherit',
  fontSize: 16,
  fontWeight: 700,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 10,
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false" style={{ flex: 'none' }}>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.3 35.1 26.8 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.6 7.1l6.3 5.3C37.4 38.4 44 33 44 24c0-1.3-.1-2.7-.4-3.5z" />
    </svg>
  )
}

function Stack({ children, onSubmit }: { children: ReactNode; onSubmit?: (e: FormEvent) => void }) {
  const style: CSSProperties = { width: '100%', maxWidth: 380, display: 'flex', flexDirection: 'column', gap: 16 }
  return onSubmit ? (
    <form onSubmit={onSubmit} style={style}>
      {children}
    </form>
  ) : (
    <div style={style}>{children}</div>
  )
}

function diagonal(w: number, h: number) {
  const y0 = h * 0.7
  const y1 = h * 0.34
  const low = h * 0.82
  const high = h * 0.46
  return `M 0 ${y0} C ${w * 0.14} ${low}, ${w * 0.28} ${high}, ${w * 0.4} ${y0 - h * 0.06} C ${w * 0.52} ${low - h * 0.04}, ${w * 0.66} ${high - h * 0.08}, ${w * 0.78} ${y0 - h * 0.18} C ${w * 0.88} ${high}, ${w * 0.95} ${y1 + h * 0.05}, ${w} ${y1}`
}

function BeeTrail() {
  const pathRef = useRef<SVGPathElement>(null)
  const beeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const path = pathRef.current
    const bee = beeRef.current
    if (!path || !bee) return
    const svg = path.ownerSVGElement
    if (!svg) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const dur = 11000
    const start = performance.now()
    let frame = 0

    const draw = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
      path.setAttribute('d', diagonal(w, h))
    }

    const place = (t: number) => {
      const sky = bee.parentElement
      if (!sky) return
      const point = path.getPointAtLength(path.getTotalLength() * t)
      const local = svg.createSVGPoint()
      local.x = point.x
      local.y = point.y
      const ctm = svg.getScreenCTM()
      if (!ctm) return
      const screen = local.matrixTransform(ctm)
      const origin = sky.getBoundingClientRect()
      bee.style.transform = `translate(${screen.x - origin.left}px, ${screen.y - origin.top}px) translate(-50%, -50%)`
    }

    draw()
    if (mq.matches) {
      place(0.35)
      return
    }
    const tick = (now: number) => {
      place(((now - start) % dur) / dur)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    window.addEventListener('resize', draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', draw)
    }
  }, [])

  return (
    <div className="login-sky" aria-hidden="true">
      <svg preserveAspectRatio="none">
        <path ref={pathRef} className="login-dash" d="M 0 800 L 1440 150" vectorEffect="non-scaling-stroke" />
      </svg>
      <div ref={beeRef} className="login-bee">
        <NurseBee pose="salom" size={108} />
      </div>
    </div>
  )
}

function Divider({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: muted, fontSize: 13 }}>
      <span style={{ flex: 1, height: 1, background: line }} />
      {text}
      <span style={{ flex: 1, height: 1, background: line }} />
    </div>
  )
}

export default function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const staff = params.get('role') === 'staff'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hint, setHint] = useState(false)
  const [me, setMe] = useState<{ email: string; name: string } | null>(null)

  useEffect(() => {
    const code = params.get('error')
    if (code === 'unconfigured') setError(t('a.login.googleMissing'))
    else if (code === 'google') setError(t('a.login.googleFail'))
    if (code) {
      const next = new URLSearchParams(params)
      next.delete('error')
      setParams(next, { replace: true })
    }
  }, [params, setParams, t])

  useEffect(() => {
    let dead = false
    void fetch('/api/auth/me')
      .then(async (res) => {
        if (!res.ok) return
        const body = (await res.json()) as { email?: string; name?: string }
        if (!dead && body.email) setMe({ email: body.email, name: body.name || body.email })
      })
      .catch(() => {})
    return () => {
      dead = true
    }
  }, [])

  const signOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setMe(null)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/auth/staff', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username: email.trim(), password }),
      })
      setBusy(false)
      if (!res.ok) return setError(t('a.login.error'))
      navigate('/admin', { replace: true })
    } catch {
      setBusy(false)
      setError('Sign-in is not configured yet.')
    }
  }

  const go = (role: 'user' | 'staff') => setParams(role === 'staff' ? { role: 'staff' } : {}, { replace: true })

  return (
    <div style={{ minHeight: '100dvh', background: '#fff', color: ink, fontFamily: FONT, lineHeight: 1.5, fontSize: 15, display: 'flex', flexDirection: 'column', ['--a-ink' as string]: ink, ['--a-muted' as string]: muted, ['--a-line' as string]: line, ['--a-surface' as string]: '#fff' }}>
      <header style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '18px 24px' }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
          <LogoLockup mark={40} />
        </a>
        <AdminLang />
      </header>
      <main style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 20px 72px' }}>
        <BeeTrail />
        <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 380, display: 'flex', justifyContent: 'center', background: '#fff' }}>
        {!staff ? (
          <Stack>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <h1 style={{ margin: 0, fontSize: 32, fontWeight: 650, lineHeight: 1.1, letterSpacing: '-0.035em', color: ink }}>{t('a.login.userTitle')}</h1>
              <span style={{ fontSize: 15, color: muted }}>{t('a.login.userSubtitle')}</span>
            </div>
            {me ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 14, color: muted }}>{t('a.login.signedIn')}</span>
                <strong style={{ fontSize: 18, color: ink }}>{me.name}</strong>
                <span style={{ fontSize: 14, color: muted }}>{me.email}</span>
                <button type="button" onClick={() => void signOut()} style={{ ...yellowBtn, cursor: 'pointer' }}>
                  {t('a.login.signOut')}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  window.location.href = '/api/auth/google'
                }}
                style={{ ...yellowBtn, background: '#fff', border: '2px solid #FDCC0D', fontWeight: 600, cursor: 'pointer' }}
              >
                <GoogleMark />
                {t('a.login.google')}
              </button>
            )}
            {error && (
              <span role="alert" style={{ fontSize: 14, color: ink, fontWeight: 600 }}>
                {error}
              </span>
            )}
            {!me && (
              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
                <button
                  type="button"
                  disabled
                  style={{ height: 48, borderRadius: 12, border: `1px solid ${line}`, background: '#F4F6FA', color: muted, fontFamily: 'inherit', fontSize: 16, fontWeight: 600, cursor: 'not-allowed' }}
                >
                  {t('a.login.myid')}
                </button>
                <span style={{ position: 'absolute', top: -10, right: 10, height: 22, padding: '0 10px', border: '1px solid #FDCC0D', borderRadius: 999, background: '#FFF4C4', color: ink, fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>{t('a.login.soon')}</span>
              </div>
            )}
            <Divider text={t('a.login.or')} />
            <button
              type="button"
              onClick={() => go('staff')}
              style={{ height: 48, borderRadius: 12, border: `1px solid ${ink}`, background: '#fff', color: ink, fontFamily: 'inherit', fontSize: 16, fontWeight: 600, cursor: 'pointer' }}
            >
              {t('a.login.asStaff')}
            </button>
          </Stack>
        ) : (
          <Stack onSubmit={(e) => void submit(e)}>
            <button
              type="button"
              onClick={() => go('user')}
              style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 6, border: 'none', background: 'transparent', padding: 0, fontFamily: 'inherit', fontSize: 15, fontWeight: 600, color: ink, cursor: 'pointer' }}
            >
              <ArrowLeft size={18} strokeWidth={2} aria-hidden />
              {t('a.login.asUser')}
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <h1 style={{ margin: 0, fontSize: 32, fontWeight: 650, lineHeight: 1.1, letterSpacing: '-0.035em', color: ink }}>{t('a.login.title')}</h1>
              <span style={{ fontSize: 15, color: muted }}>{t('a.login.subtitle')}</span>
            </div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={label}>{t('a.login.email')}</span>
              <input type="text" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} style={field} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={label}>{t('a.login.password')}</span>
              <span style={{ position: 'relative', display: 'block' }}>
                <input
                  type={show ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ ...field, paddingRight: 48 }}
                />
                <button
                  type="button"
                  aria-label={show ? t('a.login.hide') : t('a.login.show')}
                  onClick={() => setShow((v) => !v)}
                  style={{ position: 'absolute', right: 4, top: 2, width: 44, height: 44, border: 'none', background: 'transparent', borderRadius: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: muted }}
                >
                  {show ? <EyeOff size={18} strokeWidth={1.75} aria-hidden /> : <Eye size={18} strokeWidth={1.75} aria-hidden />}
                </button>
              </span>
            </label>
            <button
              type="button"
              onClick={() => setHint((v) => !v)}
              style={{ alignSelf: 'flex-start', border: 'none', background: 'transparent', padding: 0, fontFamily: 'inherit', fontSize: 14, fontWeight: 600, color: ink, cursor: 'pointer' }}
            >
              {t('a.login.forgot')}
            </button>
            {hint && <span style={{ fontSize: 14, color: muted, marginTop: -8 }}>{t('a.login.forgotHint')}</span>}
            {error && (
              <span role="alert" style={{ fontSize: 14, color: ink, fontWeight: 600 }}>
                {error}
              </span>
            )}
            <button type="submit" disabled={busy} style={{ ...yellowBtn, cursor: busy ? 'wait' : 'pointer' }}>
              {busy && <Loader2 size={18} className="animate-spin" aria-hidden />}
              {t('a.login.submit')}
            </button>
            <span style={{ fontSize: 13, color: muted, lineHeight: 1.45 }}>{t('a.login.note')}</span>
          </Stack>
        )}
        </div>
      </main>
    </div>
  )
}
