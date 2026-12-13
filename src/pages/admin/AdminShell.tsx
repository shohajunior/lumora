import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { Bell, ChevronDown, LogOut, Moon, Settings, Sun, Volume2, VolumeX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink, useLocation } from 'react-router'
import { Flag } from '@/components/Flag'
import { Select } from '@/components/Select'
import { localizeName } from '@/lib/localize'
import { LANGS, setLanguage, type Lang } from '@/i18n'
import { C, FONT, GRADIENT, iconButton, pillButton } from '@/features/admin/ui'
import type { Theme } from '@/features/admin/theme'
import type { Profile } from '@/features/admin/useStaff'

const NAV = [
  { to: '/admin/feed', key: 'feed' },
  { to: '/admin/overview', key: 'overview' },
  { to: '/admin/doctors', key: 'doctors' },
  { to: '/admin/report', key: 'report' },
  { to: '/admin/qr', key: 'qr' },
  { to: '/admin/card', key: 'card' },
  { to: '/admin/quarantine', key: 'quarantine' },
] as const

const navLink = (active: boolean) => ({
  flex: 'none',
  height: 40,
  padding: '0 18px',
  borderRadius: 999,
  background: active ? C.green : 'transparent',
  color: active ? C.onGreen : C.ink,
  fontSize: 15,
  fontWeight: 600,
  display: 'inline-flex',
  alignItems: 'center',
  whiteSpace: 'nowrap' as const,
  textDecoration: 'none',
})

export function AdminLang() {
  const { t, i18n } = useTranslation()
  return (
    <Select
      value={i18n.language}
      label={t('a.nav.language')}
      align="right"
      menuMinWidth={160}
      onChange={(v) => setLanguage(v as Lang)}
      options={LANGS.map((l) => ({
        value: l,
        label: l === 'uz' ? 'Oʻzbekcha' : l === 'ru' ? 'Русский' : 'English',
        icon: <Flag lang={l} />,
      }))}
      style={{ ...pillButton, padding: '0 10px 0 12px', fontSize: 14, gap: 8 }}
    >
      {({ open }) => (
        <>
          <Flag lang={i18n.language as Lang} size={18} />
          <span style={{ textTransform: 'uppercase' }}>{i18n.language}</span>
          <ChevronDown size={16} strokeWidth={2} aria-hidden className="sel-chevron" data-open={open} />
        </>
      )}
    </Select>
  )
}

export function AdminShell({
  profile,
  children,
  unread,
  count,
  sound,
  onSound,
  onBell,
  onLogout,
  theme = 'light',
  onTheme,
  scrollOnNav = true,
  limited = false,
}: {
  profile: Profile
  children: ReactNode
  unread: boolean
  count?: number
  sound: boolean
  onSound: () => void
  onBell: () => void
  onLogout: () => void
  theme?: Theme
  onTheme?: () => void
  scrollOnNav?: boolean
  /** The moderator's shell: no tabs, settings, bell or sound, only the work itself. */
  limited?: boolean
}) {
  const { pathname } = useLocation()
  useEffect(() => {
    if (scrollOnNav) window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname, scrollOnNav])
  const { t } = useTranslation()
  const h = profile.hospital
  return (
    <div data-theme={theme} style={{ minHeight: '100dvh', boxSizing: 'border-box', padding: 'clamp(8px, 2vw, 24px)', background: GRADIENT, fontFamily: FONT, color: C.ink, lineHeight: 1.5, fontSize: 15 }}>
      <div
        style={{
          maxWidth: 1392,
          margin: '0 auto',
          boxSizing: 'border-box',
          borderRadius: 36,
          background: 'var(--a-frame)',
          border: '1px solid var(--a-glass-border)',
          padding: '20px clamp(12px, 2vw, 24px) 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <header className="no-print" style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', flex: 'none' }}>
            <img src="/logo.png" alt="Sayro" style={{ height: 48, width: 'auto', display: 'block' }} />
          </div>
          {!limited && (
          <nav aria-label={t('a.nav.main')} style={{ minWidth: 0, display: 'flex', justifyContent: 'center' }} className="admin-nav">
            <div style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 999, background: 'var(--a-glass)', border: `1px solid ${C.line}`, overflowX: 'auto', maxWidth: '100%', scrollbarWidth: 'none' }}>
              {NAV.map((n) => (
                <NavLink key={n.key} to={n.to} style={({ isActive }) => navLink(isActive)}>
                  {t(`a.nav.${n.key}`)}
                </NavLink>
              ))}
            </div>
          </nav>
          )}
          <div className="admin-right" style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none', marginLeft: 'auto' }}>
            {!limited && (
              <>
                <NavLink to="/admin/settings" style={pillButton} aria-label={t('a.nav.settings')}>
                  <Settings size={18} strokeWidth={1.75} aria-hidden />
                  <span className="admin-hide-sm">{t('a.nav.settings')}</span>
                </NavLink>
                <button type="button" aria-label={count ? `${t('a.nav.alerts')}: ${count}` : t('a.nav.alerts')} onClick={onBell} style={iconButton}>
                  <Bell size={18} strokeWidth={1.75} aria-hidden />
                  {count !== undefined && count > 0 ? (
                <span aria-hidden="true" style={{ position: 'absolute', right: -4, top: -4, minWidth: 18, height: 18, padding: '0 5px', borderRadius: 999, background: C.crit, color: '#FFFFFF', fontSize: 11, fontWeight: 700, lineHeight: '18px', textAlign: 'center', boxSizing: 'border-box', fontVariantNumeric: 'tabular-nums', border: `2px solid ${C.white}` }}>
                  {count > 9 ? '9+' : count}
                </span>
              ) : (
                count === undefined && unread && <span style={{ position: 'absolute', right: 8, top: 8, width: 8, height: 8, borderRadius: 999, background: C.honey, border: `1px solid ${C.white}` }} />
              )}
                </button>
              </>
            )}
            {onTheme && (
              <button type="button" aria-label={t('a.nav.theme')} aria-pressed={theme === 'dark'} onClick={onTheme} style={iconButton}>
                {theme === 'dark' ? <Sun size={18} strokeWidth={1.75} aria-hidden /> : <Moon size={18} strokeWidth={1.75} aria-hidden />}
              </button>
            )}
            {!limited && (
              <button type="button" aria-label={t('a.nav.sound')} aria-pressed={sound} onClick={onSound} style={iconButton}>
                {sound ? <Volume2 size={18} strokeWidth={1.75} aria-hidden /> : <VolumeX size={18} strokeWidth={1.75} aria-hidden />}
              </button>
            )}
            <button type="button" aria-label={t('a.nav.logout')} title={t('a.nav.logout')} onClick={onLogout} style={iconButton}>
              <LogOut size={18} strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        </header>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 20, fontWeight: 600 }}>{localizeName(h?.name)}</span>
            <span style={{ fontSize: 15, color: C.muted }}>{[localizeName(h?.city), localizeName(h?.district)].filter(Boolean).join(', ')}</span>
            {limited && (
              <span style={{ height: 24, padding: '0 10px', borderRadius: 999, background: C.honeyLight, color: C.ink, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>{t('a.q.modBadge')}</span>
            )}
          </div>
          <AdminLang />
        </div>
        <div key={pathname} className="page-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {children}
        </div>
      </div>
    </div>
  )
}
