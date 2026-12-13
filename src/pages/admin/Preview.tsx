import { useState } from 'react'
import { Route, Routes, useSearchParams } from 'react-router'
import { demoDir as dir, demoProfile as profile, demoRows as rows, demoStats } from '@/features/admin/fixtures'
import { useTheme } from '@/features/admin/theme'
import { Alerts } from './Alerts'
import { AdminShell } from './AdminShell'
import { DoctorPage, Doctors } from './Doctors'
import { Feed } from './Feed'
import { Overview } from './Overview'
import { Posters } from './Posters'
import { Quarantine } from './Quarantine'
import { Report } from './Report'

const stats = demoStats()
const quarantined = rows.map((r, i) => (i < 3 ? { ...r, id: 'q' + i, quarantined: true, counted: false, quarantine_reason: 'burst_volume,burst_similar_text' } : r))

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
        <Route path="qr" element={<Posters hospitalId="h" dir={dir} />} />
        <Route path="report" element={<Report hospitalId="h" />} />
        <Route path="empty" element={<Feed rows={[]} dir={dir} status="live" openId={null} onOpen={() => undefined} />} />
        <Route path="*" element={<Feed rows={rows} dir={dir} status="live" openId={openId} onOpen={onOpen} />} />
      </Routes>
    </AdminShell>
  )
}
