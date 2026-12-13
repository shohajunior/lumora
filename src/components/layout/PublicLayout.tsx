import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { Building2, UserRound } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router'
import { AskDock } from '@/components/AskDock'
import { LogoLockup } from '@/components/LogoLockup'
import { CONTACT_EMAIL } from '@/legal/config'
import { AdminLang } from '@/pages/admin/AdminShell'
import { C, FONT } from '@/features/admin/ui'

const navLink = { height: 40, padding: '0 14px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', fontSize: 15, fontWeight: 600, textDecoration: 'none', color: C.ink, whiteSpace: 'nowrap' } as const

export function PublicLayout() {
  const { t } = useTranslation()
  const { pathname, hash } = useLocation()
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    let dead = false
    void fetch('/api/auth/me')
      .then(async (res) => {
        if (!res.ok) return
        const body = (await res.json()) as { name?: string; email?: string }
        if (!dead) setUser({ name: body.name || '', email: body.email || '' })
      })
      .catch(() => {})
    return () => {
      dead = true
    }
  }, [pathname])

  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) {
      const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }))
      return () => cancelAnimationFrame(frame)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  useEffect(() => {
    const root = document.querySelector('main') ?? document.body
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const seen = new WeakSet<Element>()
    let io: IntersectionObserver | null = null
    if (!reduce) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            entry.target.classList.add('is-in')
            io?.unobserve(entry.target)
          }
        },
        { threshold: 0.08 },
      )
    }
    const scan = () => {
      root.querySelectorAll('.reveal').forEach((el) => {
        if (seen.has(el)) return
        seen.add(el)
        if (reduce) el.classList.add('is-in')
        else io?.observe(el)
      })
    }
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(root, { childList: true, subtree: true })
    return () => {
      mo.disconnect()
      io?.disconnect()
    }
  }, [pathname])

  return (
    <div style={{ minHeight: '100dvh', background: '#fff', fontFamily: FONT, color: C.ink, lineHeight: 1.5, fontSize: 16, overflowX: 'clip' }}>
      <header className={scrolled ? 'site-header is-scrolled' : 'site-header'}>
        <div className="site-header-row">
          <Link to="/" className="brand-lockup" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', flex: 'none' }}>
            <LogoLockup mark={44} />
          </Link>
          <nav aria-label={t('a.nav.main')} className="site-nav" style={{ flex: 1, justifyContent: 'center', gap: 4 }}>
            <Link to="/#how" style={navLink} className="site-nav-opt">{t('w.nav.how')}</Link>
            <Link to="/#protection" style={navLink} className="site-nav-opt">{t('w.nav.protection')}</Link>
            <Link to="/#pricing" style={navLink}>{t('w.nav.pricing')}</Link>
            <Link to="/places" style={navLink}>{t('w.nav.find')}</Link>
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 'none', marginLeft: 'auto' }}>
            <AdminLang />
            <Link
              to={user ? '/profile' : '/login'}
              aria-label={t('w.nav.signIn')}
              style={{ flex: 'none', height: 40, padding: '0 16px', borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, color: C.ink, fontSize: 15, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', textDecoration: 'none' }}
            >
              <UserRound size={18} strokeWidth={1.75} aria-hidden />
              <span className="admin-hide-sm">{(user?.name || user?.email || '').split(' ')[0] || t('w.nav.signIn')}</span>
            </Link>
            <Link
              to="/#request"
              className="site-cta"
              style={{ flex: 'none', height: 40, padding: '0 18px', borderRadius: 999, background: C.green, color: C.onGreen, fontSize: 15, fontWeight: 600, alignItems: 'center', gap: 8, whiteSpace: 'nowrap', textDecoration: 'none' }}
            >
              <Building2 size={16} strokeWidth={2} aria-hidden />
              {t('w.nav.connect')}
            </Link>
          </div>
        </div>
      </header>
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '28px clamp(16px, 4vw, 48px) 0', display: 'flex', flexDirection: 'column', gap: 'clamp(64px, 9vw, 96px)' }}>
        <main key={pathname} className="page-in" style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(64px, 9vw, 96px)' }}>
          <Outlet />
        </main>
      </div>
      <footer style={{ marginTop: 72, borderTop: `1px solid ${C.line}`, background: '#F4F6FA' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '48px clamp(16px, 4vw, 48px) 28px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '32px 40px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <LogoLockup mark={40} />
            <p style={{ margin: 0, maxWidth: 260, fontSize: 15, color: C.muted }}>{t('w.hero.lead')}</p>
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15 }}>
            <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: C.muted }}>{t('w.nav.find')}</span>
            <Link to="/#how" style={{ color: C.ink, textDecoration: 'none' }}>{t('w.nav.how')}</Link>
            <Link to="/#protection" style={{ color: C.ink, textDecoration: 'none' }}>{t('w.nav.protection')}</Link>
            <Link to="/#pricing" style={{ color: C.ink, textDecoration: 'none' }}>{t('w.nav.pricing')}</Link>
            <Link to="/places" style={{ color: C.ink, textDecoration: 'none' }}>{t('w.nav.find')}</Link>
          </nav>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15 }}>
            <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: C.muted }}>{t('w.nav.connect')}</span>
            <Link to="/#request" style={{ color: C.ink, textDecoration: 'none' }}>{t('w.lead.title')}</Link>
            <Link to="/login" style={{ color: C.ink, textDecoration: 'none' }}>{t('w.nav.signIn')}</Link>
            <Link to="/login?role=staff" style={{ color: C.ink, textDecoration: 'none' }}>{t('w.nav.login')}</Link>
          </nav>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15 }}>
            <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: C.muted }}>{t('w.legal.terms')}</span>
            <Link to="/legal/privacy" style={{ color: C.ink, textDecoration: 'none' }}>{t('w.legal.privacy')}</Link>
            <Link to="/legal/terms" style={{ color: C.ink, textDecoration: 'none' }}>{t('w.legal.terms')}</Link>
            <Link to="/legal/rules" style={{ color: C.ink, textDecoration: 'none' }}>{t('w.legal.rules')}</Link>
            <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: C.ink, textDecoration: 'none' }}>{CONTACT_EMAIL}</a>
          </nav>
        </div>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '16px clamp(16px, 4vw, 48px) 28px', borderTop: `1px solid ${C.line}`, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', fontSize: 13, color: C.muted }}>
          <span>© 2026 Sayro</span>
          <span>{t('w.list.lead')}</span>
        </div>
      </footer>
      {user && <AskDock name={(user.name || user.email).split(' ')[0]} />}
    </div>
  )
}
