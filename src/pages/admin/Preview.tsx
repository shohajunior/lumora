import { useState } from 'react'
import { Route, Routes, useSearchParams } from 'react-router'
import { demoDir as dir, demoProfile as profile, demoRows as rows, demoStats } from '@/features/admin/fixtures'
import { useTheme } from '@/features/admin/theme'
import { Alerts } from './Alerts'
import { CardPage } from './CardPage'
import { SettingsPage } from './Settings'
import { AdminShell } from './AdminShell'
import { DoctorPage, Doctors } from './Doctors'
import { Feed } from './Feed'
import { Overview } from './Overview'
import { Posters } from './Posters'
import { Quarantine } from './Quarantine'
import { Report } from './Report'

const stats = demoStats()
const codes = [
  { token: 'demo-reception', kind: 'place' as const, place_id: 'p1', staff_id: null, active: true },
  ...['s1', 's2', 's3'].map((id) => ({ token: `demo-${id}`, kind: 'staff' as const, place_id: null, staff_id: id, active: true })),
]
const quarantined = rows.map((r, i) => (i < 3 ? { ...r, id: 'q' + i, quarantined: true, counted: false, quarantine_reason: 'burst_volume,burst_similar_text' } : r))

const demoCard = {
  about: 'Lake-view rooms and a pool on the Charvak shore.',
  phone: '+998 90 123 45 67',
  hours: '09:00-21:00',
  bookingUrl: '',
  photoUrl: '',
  services: [{ name: 'Day pass with pool', price: '150 000 UZS' }],
}

const demoReport = {
  from: new Date(Date.now() - 7 * 86400_000).toISOString(),
  to: new Date().toISOString(),
  total: 30,
  problems: [
    { category: 'food', title: 'Kitchen closed while the listing says open', where: 'Basseyn', note: 'Guests arrived expecting lunch by the pool.', count: 6, prevCount: 3, critical: 1 },
    { category: 'waiting', title: 'Parking full on Saturday', where: 'Qabulxona', note: 'Most complaints come between 11:00 and 14:00.', count: 4, prevCount: 4, critical: 0 },
  ],
  dynamics: [
    { category: 'food', thisWeek: 6, prevWeek: 3 },
    { category: 'waiting', thisWeek: 4, prevWeek: 4 },
    { category: 'cleanliness', thisWeek: 2, prevWeek: 5 },
  ],
  actions: [
    { text: "Show kitchen hours and pool status in today's update.", owner: 'Manager', due: 'Today' },
    { text: 'Open the second parking area on weekends.', owner: 'Reception', due: 'By Friday' },
  ],
}

export default function Preview() {
  const [params, setParams] = useSearchParams()
  const [sound, setSound] = useState(true)
  const [theme, toggle] = useTheme()
  const openId = params.get('id')
  const onOpen = (id: string | null) => setParams(id ? { id } : {}, { replace: true })
  return (
    <AdminShell theme={theme} onTheme={toggle} profile={profile} unread count={3} sound={sound} onSound={() => setSound(!sound)} onBell={() => undefined} onLogout={() => undefined}>
      <Routes>
        <Route path="overview" element={<Overview stats={stats} rows={rows} dir={dir} director={params.get('director') === '1'} />} />
        <Route path="doctors" element={<Doctors stats={stats} dir={dir} />} />
        <Route path="doctors/:id" element={<DoctorPage stats={stats} dir={dir} rows={rows} />} />
        <Route path="alerts" element={<Alerts dir={dir} rows={rows} onMarkAll={() => undefined} />} />
        <Route path="quarantine" element={<Quarantine rows={quarantined} dir={dir} status="live" />} />
        <Route path="qr" element={<Posters hospitalId="h" dir={dir} demoCodes={codes} />} />
        <Route path="report" element={<Report hospitalId="h" demo={demoReport} />} />
        <Route path="card" element={<CardPage profile={profile} demo={demoCard} />} />
        <Route path="settings" element={<SettingsPage hospitalId="h" demo />} />
        <Route path="empty" element={<Feed rows={[]} dir={dir} status="live" openId={null} onOpen={() => undefined} />} />
        <Route path="*" element={<Feed rows={rows} dir={dir} status="live" openId={openId} onOpen={onOpen} />} />
      </Routes>
    </AdminShell>
  )
}
