import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router'
import { NurseBee } from '@/components/mascot/NurseBee'
import { useTheme } from '@/features/admin/theme'
import { notificationCount } from '@/features/admin/notifications'
import { useDirectory } from '@/features/admin/useDirectory'
import { useFeedbackFeed } from '@/features/admin/useFeedbackFeed'
import { useStats } from '@/features/admin/useStats'
import { signOut, useStaff, type Profile } from '@/features/admin/useStaff'
import { C, Empty, FONT, GRADIENT, glass, toneOf } from '@/features/admin/ui'
import { AdminShell } from './AdminShell'
import { Feed } from './Feed'

const Overview = lazy(() => import('./Overview').then((m) => ({ default: m.Overview })))
const Doctors = lazy(() => import('./Doctors').then((m) => ({ default: m.Doctors })))
const DoctorPage = lazy(() => import('./Doctors').then((m) => ({ default: m.DoctorPage })))
const Alerts = lazy(() => import('./Alerts').then((m) => ({ default: m.Alerts })))
const Report = lazy(() => import('./Report').then((m) => ({ default: m.Report })))
const Posters = lazy(() => import('./Posters').then((m) => ({ default: m.Posters })))
const Quarantine = lazy(() => import('./Quarantine').then((m) => ({ default: m.Quarantine })))
const SettingsPage = lazy(() => import('./Settings').then((m) => ({ default: m.SettingsPage })))
const CardPage = lazy(() => import('./CardPage').then((m) => ({ default: m.CardPage })))
const DoctorCabinet = lazy(() => import('./DoctorCabinet').then((m) => ({ default: m.DoctorCabinet })))

const SOUND_KEY = 'medovoz.sound'
const STATS_PATHS = ['/admin/overview', '/admin/doctors']

function chime(critical: boolean) {
  try {
    const ctx = new AudioContext()
    const notes = critical ? [660, 520] : [520, 780]
    notes.forEach((f, i) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = f
      const at = ctx.currentTime + i * 0.14
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(0.18, at + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.3)
      o.connect(g).connect(ctx.destination)
      o.start(at)
      o.stop(at + 0.32)
    })
    setTimeout(() => void ctx.close(), 800)
  } catch {
    return
  }
}

function Soon() {
  const { t } = useTranslation()
  return (
    <Empty title={t('a.soon.title')} body={t('a.soon.body')}>
      <NurseBee pose="korsatmoqda" />
    </Empty>
  )
}

function Fallback() {
  return <div className="skeleton" style={{ ...glass, height: 240 }} />
}

/** The moderator sees only the suspicious reviews of one hospital and decides: approve or reject. */
function ModeratorWorkspace({ profile, theme, onTheme, onLogout }: { profile: Profile; theme: 'light' | 'dark'; onTheme: () => void; onLogout: () => void }) {
  const { rows, status } = useFeedbackFeed()
  const { dir } = useDirectory(profile.hospital_id)
  return (
    <AdminShell profile={profile} limited unread={false} sound={false} onSound={() => undefined} onBell={() => undefined} theme={theme} onTheme={onTheme} onLogout={onLogout}>
      <Suspense fallback={<Fallback />}>
        <Quarantine rows={rows} dir={dir} status={status} moderator />
      </Suspense>
    </AdminShell>
  )
}

function Workspace({ profile, theme, onTheme }: { profile: Profile; theme: 'light' | 'dark'; onTheme: () => void }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const { rows, status, lastInsertAt } = useFeedbackFeed()
  const { dir, markAllRead } = useDirectory(profile.hospital_id)
  const director = profile.role === 'director'
  const version = useMemo(() => `${rows.length}:${rows.reduce((m, r) => (r.updated_at > m ? r.updated_at : m), '')}`, [rows])
  const stats = useStats(version, STATS_PATHS.some((p) => location.pathname.startsWith(p)))
  const [sound, setSound] = useState(() => {
    try {
      return localStorage.getItem(SOUND_KEY) !== 'off'
    } catch {
      return true
    }
  })
  const heard = useRef<number | null>(null)

  useEffect(() => {
    if (!lastInsertAt || heard.current === lastInsertAt) return
    heard.current = lastInsertAt
    if (sound && rows[0]) chime(toneOf(rows[0]) === 'critical')
  }, [lastInsertAt, sound, rows])

  const openId = params.get('id')
  const dept = params.get('dept') ?? ''
  const onOpen = (id: string | null) => setParams(id ? { id } : {}, { replace: true })
  const count = useMemo(
    () => notificationCount(rows.map((r) => ({ ...r, critical: toneOf(r) === 'critical' })), dir.alerts, Date.now()),
    [rows, dir.alerts],
  )

  const toggleSound = () => {
    const next = !sound
    setSound(next)
    try {
      localStorage.setItem(SOUND_KEY, next ? 'on' : 'off')
    } catch {
      return
    }
  }

  const feed = <Feed rows={rows} dir={dir} status={status} openId={openId} onOpen={onOpen} initialDept={dept} />

  return (
    <AdminShell
      profile={profile}
      unread={count > 0}
      count={count}
      sound={sound}
      onSound={toggleSound}
      onBell={() => navigate('/admin/alerts')}
      theme={theme}
      onTheme={onTheme}
      onLogout={() => void signOut().then(() => navigate('/login?role=staff', { replace: true }))}
    >
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route index element={director ? <Navigate to="overview" replace /> : feed} />
          <Route path="feed" element={feed} />
          <Route path="overview" element={<Overview stats={stats} rows={rows} dir={dir} director={director} />} />
          <Route path="doctors" element={<Doctors stats={stats} dir={dir} />} />
          <Route path="doctors/:id" element={<DoctorPage stats={stats} dir={dir} rows={rows} />} />
          <Route path="alerts" element={<Alerts dir={dir} rows={rows} onMarkAll={markAllRead} />} />
          <Route path="report" element={<Report hospitalId={profile.hospital_id} />} />
          <Route path="qr" element={<Posters hospitalId={profile.hospital_id} dir={dir} />} />
          <Route path="quarantine" element={<Quarantine rows={rows} dir={dir} status={status} />} />
          <Route path="settings" element={<SettingsPage hospitalId={profile.hospital_id} />} />
          <Route path="card" element={<CardPage profile={profile} />} />
          <Route path="*" element={<Soon />} />
        </Routes>
      </Suspense>
    </AdminShell>
  )
}

function Center({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: GRADIENT, fontFamily: FONT, color: C.ink }}>
      {children}
    </div>
  )
}

export default function AdminApp() {
  const { t } = useTranslation()
  const staff = useStaff()
  const [theme, toggleTheme] = useTheme()
  const navigate = useNavigate()

  if (staff.status === 'loading')
    return (
      <Center>
        <Loader2 size={32} className="animate-spin" color={C.ink} aria-label="…" />
      </Center>
    )
  if (staff.status === 'signed_out') return <Navigate to="/login?role=staff" replace />
  if (staff.status === 'no_profile')
    return (
      <div data-theme={theme}>
        <Center>
          <Empty title={t('a.login.noProfile')}>
            <button type="button" onClick={() => void signOut()} style={{ marginTop: 8, height: 40, padding: '0 20px', borderRadius: 999, border: 'none', background: C.green, color: C.onGreen, fontFamily: 'inherit', fontWeight: 600, cursor: 'pointer' }}>
              {t('a.nav.logout')}
            </button>
          </Empty>
        </Center>
      </div>
    )
  const logout = () => void signOut().then(() => navigate('/login?role=staff', { replace: true }))
  if (staff.profile.role === 'doctor')
    return (
      <Suspense fallback={null}>
        <DoctorCabinet profile={staff.profile} theme={theme} onTheme={toggleTheme} onLogout={logout} />
      </Suspense>
    )
  if (staff.profile.role === 'moderator') return <ModeratorWorkspace profile={staff.profile} theme={theme} onTheme={toggleTheme} onLogout={logout} />
  return <Workspace profile={staff.profile} theme={theme} onTheme={toggleTheme} />
}
