import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, Eye, EyeOff, Info, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { AuthLogo, type AuthProvider } from '@/components/AuthLogo'
import { getSupabase } from '@/lib/supabase'
import { C, FONT, GRADIENT, glass } from '@/features/admin/ui'
import { useTheme } from '@/features/admin/theme'
import { AdminLang } from '@/pages/admin/AdminShell'

const field: CSSProperties = {
  height: 52,
  borderRadius: 14,
  border: `1px solid ${C.line}`,
  background: C.white,
  padding: '0 16px',
  fontFamily: 'inherit',
  fontSize: 17,
  color: C.ink,
  boxSizing: 'border-box',
  width: '100%',
  outline: 'none',
}

const label: CSSProperties = { fontSize: 15, fontWeight: 600 }

const soonBadge: CSSProperties = { height: 22, padding: '0 8px', borderRadius: 999, background: C.honeyLight, color: C.ink, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center' }

function ProviderButton({ provider, text }: { provider: AuthProvider; text: string }) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      disabled
      title={t('a.login.soon')}
      style={{ height: 56, borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, color: C.muted, fontFamily: 'inherit', fontSize: 16, fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 12, cursor: 'not-allowed', padding: '0 20px' }}
    >
      <AuthLogo provider={provider} />
      {text}
      <span style={soonBadge}>{t('a.login.soon')}</span>
    </button>
  )
}

function Card({ children, onSubmit }: { children: ReactNode; onSubmit?: (e: FormEvent) => void }) {
  const style: CSSProperties = { ...glass, width: '100%', maxWidth: 440, boxSizing: 'border-box', padding: 'clamp(20px, 5vw, 32px)', display: 'flex', flexDirection: 'column', gap: 18 }
  return onSubmit ? (
    <form onSubmit={onSubmit} style={style}>
      {children}
    </form>
  ) : (
    <div style={style}>{children}</div>
  )
}

function Divider({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: C.muted, fontSize: 13 }}>
      <span style={{ flex: 1, height: 1, background: C.line }} />
      {text}
      <span style={{ flex: 1, height: 1, background: C.line }} />
    </div>
  )
}

export default function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const staff = params.get('role') === 'staff'
  const [theme] = useTheme()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hint, setHint] = useState(false)

  useEffect(() => {
    try {
      void getSupabase()
        .auth.getSession()
        .then(({ data }) => {
          if (data.session) navigate('/admin', { replace: true })
        })
        .catch(() => setError('Sign-in is not configured yet.'))
    } catch {
      setError('Sign-in is not configured yet.')
    }
  }, [navigate])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { error: err } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password })
      setBusy(false)
      if (err) return setError(t('a.login.error'))
      navigate('/admin', { replace: true })
    } catch {
      setBusy(false)
      setError('Sign-in is not configured yet.')
    }
  }

  const go = (role: 'user' | 'staff') => setParams(role === 'staff' ? { role: 'staff' } : {}, { replace: true })

  return (
    <div data-theme={theme} style={{ minHeight: '100dvh', boxSizing: 'border-box', padding: 'clamp(12px, 3vw, 24px)', background: GRADIENT, fontFamily: FONT, color: C.ink, lineHeight: 1.5, fontSize: 15 }}>
      <div
        style={{
          maxWidth: 1392,
          minHeight: 'calc(100dvh - 48px)',
          margin: '0 auto',
          boxSizing: 'border-box',
          borderRadius: 36,
          background: 'var(--a-frame)',
          border: '1px solid var(--a-glass-border)',
          padding: '20px clamp(16px, 3vw, 24px) 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <a href="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <img src="/logo.png" alt="Sayro" style={{ height: 52, width: 'auto', display: 'block' }} />
          </a>
          <AdminLang />
        </header>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {!staff ? (
            <Card>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <h1 style={{ margin: 0, fontSize: 32, fontWeight: 600, lineHeight: 1.2 }}>{t('a.login.userTitle')}</h1>
                <span style={{ fontSize: 17, color: C.muted }}>{t('a.login.userSubtitle')}</span>
              </div>
              <ProviderButton provider="myid" text={t('a.login.myid')} />
              <span style={{ display: 'flex', gap: 8, fontSize: 14, color: C.muted }}>
                <Info size={18} strokeWidth={1.75} aria-hidden style={{ flex: 'none', marginTop: 2 }} />
                {t('a.login.userNote')}
              </span>
              <Divider text={t('a.login.or')} />
              <button
                type="button"
                onClick={() => go('staff')}
                style={{ height: 52, borderRadius: 999, border: `1px solid ${C.green}`, background: 'transparent', color: C.ink, fontFamily: 'inherit', fontSize: 17, fontWeight: 600, cursor: 'pointer' }}
              >
                {t('a.login.asStaff')}
              </button>
            </Card>
          ) : (
            <Card onSubmit={(e) => void submit(e)}>
              <button
                type="button"
                onClick={() => go('user')}
                style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 6, border: 'none', background: 'transparent', padding: 0, fontFamily: 'inherit', fontSize: 15, fontWeight: 600, color: C.ink, cursor: 'pointer' }}
              >
                <ArrowLeft size={18} strokeWidth={2} aria-hidden />
                {t('a.login.asUser')}
              </button>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <h1 style={{ margin: 0, fontSize: 32, fontWeight: 600, lineHeight: 1.2 }}>{t('a.login.title')}</h1>
                <span style={{ fontSize: 17, color: C.muted }}>{t('a.login.subtitle')}</span>
              </div>
              <ProviderButton provider="dmed" text={t('a.login.dmed')} />
              <ProviderButton provider="myid" text={t('a.login.myid')} />
              <Divider text={t('a.login.orPassword')} />
              <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={label}>{t('a.login.email')}</span>
                <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} style={field} />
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
                    style={{ ...field, paddingRight: 56 }}
                  />
                  <button
                    type="button"
                    aria-label={show ? t('a.login.hide') : t('a.login.show')}
                    onClick={() => setShow((v) => !v)}
                    style={{ position: 'absolute', right: 4, top: 4, width: 44, height: 44, border: 'none', background: 'transparent', borderRadius: 999, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.muted }}
                  >
                    {show ? <EyeOff size={20} strokeWidth={1.75} aria-hidden /> : <Eye size={20} strokeWidth={1.75} aria-hidden />}
                  </button>
                </span>
              </label>
              <button
                type="button"
                onClick={() => setHint((v) => !v)}
                style={{ alignSelf: 'flex-start', border: 'none', background: 'transparent', padding: 0, fontFamily: 'inherit', fontSize: 15, fontWeight: 600, color: C.ink, cursor: 'pointer' }}
              >
                {t('a.login.forgot')}
              </button>
              {hint && <span style={{ fontSize: 14, color: C.muted, marginTop: -8 }}>{t('a.login.forgotHint')}</span>}
              {error && (
                <span role="alert" style={{ fontSize: 15, color: C.crit, fontWeight: 600 }}>
                  {error}
                </span>
              )}
              <button
                type="submit"
                disabled={busy}
                style={{ height: 52, borderRadius: 999, border: 'none', background: C.green, color: C.onGreen, fontFamily: 'inherit', fontSize: 17, fontWeight: 600, cursor: busy ? 'wait' : 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                {busy && <Loader2 size={20} className="animate-spin" aria-hidden />}
                {t('a.login.submit')}
              </button>
              <span style={{ display: 'flex', gap: 8, fontSize: 14, color: C.muted }}>
                <Info size={18} strokeWidth={1.75} aria-hidden style={{ flex: 'none', marginTop: 2 }} />
                {t('a.login.note')}
              </span>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
