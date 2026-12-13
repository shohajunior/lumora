import { useMemo, useState, type CSSProperties } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Select } from '@/components/Select'
import type { FeedRow } from '@/features/admin/feed'
import { doctorStatsOf, MIN_DOCTOR_REVIEWS, type DoctorStat } from '@/features/admin/stats'
import type { StatsState } from '@/features/admin/useStats'
import type { Directory } from '@/features/admin/useDirectory'
import { C, CategoryChip, Empty, StatusChip, ToneChip, TrustMeter, glass, pillButton, timeAgo, toneOf } from '@/features/admin/ui'
import { rowStyle } from './Feed'

const num: CSSProperties = { fontVariantNumeric: 'tabular-nums' }

function Trend({ value }: { value: number | null }) {
  const { t } = useTranslation()
  if (value === null) return <span style={{ color: C.muted }}>—</span>
  const label = value > 0 ? t('a.ov.up') : value < 0 ? t('a.ov.down') : t('a.ov.same')
  const color = value > 0 ? C.greenMid : value < 0 ? C.crit : C.muted
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 6, ...num }}>
      <b style={{ color }}>{value > 0 ? '+' : value < 0 ? '−' : ''}{Math.abs(value).toFixed(1)}</b>
      <span style={{ fontSize: 13, color: C.muted }}>{label}</span>
    </span>
  )
}

const GRID = 'minmax(180px, 2fr) minmax(120px, 1.2fr) minmax(90px, 0.8fr) minmax(130px, 1fr) minmax(110px, 0.9fr) minmax(80px, 0.7fr) 44px'

export function Doctors({ stats, dir }: { stats: StatsState; dir: Directory }) {
  const { t } = useTranslation()
  const [dept, setDept] = useState('')
  const [byReviews, setByReviews] = useState(false)
  const [q, setQ] = useState('')
  const now = Date.now()

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return [...dir.staff.values()]
      .filter((s) => !dept || s.department_id === dept)
      .filter((s) => !needle || `${s.full_name} ${s.position}`.toLowerCase().includes(needle))
      .map((s) => ({ s, d: doctorStatsOf(stats.rows, s.id, now) }))
      .sort((a, b) => (byReviews ? b.d.reviews - a.d.reviews : (b.d.rating ?? -1) - (a.d.rating ?? -1) || b.d.reviews - a.d.reviews))
  }, [dir.staff, stats.rows, dept, q, byReviews, now])

  const head: CSSProperties = { fontSize: 13, color: C.muted, fontWeight: 600 }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 style={{ margin: 0, fontSize: 40, fontWeight: 300, lineHeight: 1.15 }}>{t('a.doc.title')}</h1>
        <span style={{ fontSize: 15, color: C.muted }}>{t('a.doc.sub', { n: dir.staff.size })}</span>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <Select
          value={dept}
          label={t('a.doc.deptLabel')}
          menuMinWidth={220}
          onChange={setDept}
          options={[{ value: '', label: t('a.feed.any') }, ...[...dir.departments.values()].map((x) => ({ value: x.id, label: x.name }))]}
          style={{ ...pillButton, padding: '0 12px 0 16px', gap: 6 }}
        >
          {({ open }) => (
            <>
              <span>{dept ? `${t('a.doc.deptLabel')}: ${dir.departments.get(dept)?.name ?? ''}` : t('a.doc.deptAll')}</span>
              <ChevronDown size={16} strokeWidth={2} aria-hidden className="sel-chevron" data-open={open} />
            </>
          )}
        </Select>
        <button type="button" onClick={() => setByReviews((v) => !v)} style={{ ...pillButton, padding: '0 12px 0 16px' }}>
          {byReviews ? t('a.doc.sortReviews') : t('a.doc.sortRating')}
        </button>
        <div style={{ flex: '1 1 40px' }} />
        <label style={{ flex: '1 1 220px', maxWidth: 320, height: 40, borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', boxSizing: 'border-box' }}>
          <Search size={18} strokeWidth={1.75} color={C.muted} aria-hidden />
          <input type="search" aria-label={t('a.doc.search')} placeholder={t('a.doc.search')} value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'inherit', fontSize: 15, color: C.ink }} />
        </label>
      </div>

      <div style={{ ...glass, padding: '8px 0', overflowX: 'auto' }}>
        <div style={{ minWidth: 820 }}>
          <div style={{ display: 'grid', gridTemplateColumns: GRID, gap: 12, padding: '10px 24px' }}>
            <span style={head}>{t('a.doc.colDoctor')}</span>
            <span style={head}>{t('a.doc.colDept')}</span>
            <span style={head}>{t('a.doc.colRating')}</span>
            <span style={head}>{t('a.doc.colTrend')}</span>
            <span style={head}>{t('a.doc.colComplaints')}</span>
            <span style={head}>{t('a.doc.colReviews')}</span>
            <span />
          </div>
          {!stats.ready && <div className="skeleton" style={{ height: 120, margin: '0 24px' }} />}
          {stats.ready && list.length === 0 && <div style={{ padding: 24, color: C.muted }}>{t('a.doc.empty')}</div>}
          {list.map(({ s, d }) => (
            <Link
              key={s.id}
              to={`/admin/doctors/${s.id}`}
              className="admin-row"
              style={{ display: 'grid', gridTemplateColumns: GRID, gap: 12, padding: '14px 24px', alignItems: 'center', borderTop: `1px solid ${C.line}`, color: C.ink, textDecoration: 'none', fontSize: 15 }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <span style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.full_name}</span>
                <span style={{ fontSize: 13, color: C.muted }}>{s.position}</span>
              </span>
              <span>{s.department_id ? dir.departments.get(s.department_id)?.name : '—'}</span>
              <span style={{ fontSize: d.rating === null ? 14 : 24, fontWeight: d.rating === null ? 600 : 300, color: d.rating === null ? C.muted : C.ink, ...num }}>{d.rating === null ? t('a.doc.few') : d.rating.toFixed(1)}</span>
              <Trend value={d.trend} />
              <span style={{ fontWeight: 600, color: d.complaints >= 5 ? C.crit : C.ink, ...num }}>{t('a.doc.complaintsN', { n: d.complaints })}</span>
              <span style={num}>{d.reviews}</span>
              <ChevronRight size={20} strokeWidth={1.75} color={C.muted} aria-label={t('a.doc.open')} />
            </Link>
          ))}
        </div>
      </div>
      <span style={{ fontSize: 13, color: C.muted }}>{t('a.doc.fewNote', { n: MIN_DOCTOR_REVIEWS })}</span>
    </div>
  )
}

function Distribution({ d }: { d: DoctorStat }) {
  const max = Math.max(1, ...d.distribution)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {[5, 4, 3, 2, 1].map((star) => {
        const n = d.distribution[star - 1] ?? 0
        return (
          <div key={star} style={{ display: 'grid', gridTemplateColumns: '16px 1fr 28px', gap: 10, alignItems: 'center', fontSize: 14 }}>
            <b style={num}>{star}</b>
            <span style={{ height: 8, borderRadius: 999, background: C.line, overflow: 'hidden' }}>
              <span className="grow-x" style={{ display: 'block', width: `${(n / max) * 100}%`, height: '100%', background: star >= 4 ? C.greenMid : star === 3 ? C.honey : C.crit }} />
            </span>
            <span style={{ textAlign: 'right', color: C.muted, ...num }}>{n}</span>
          </div>
        )
      })}
    </div>
  )
}

export function DoctorPage({ stats, dir, rows }: { stats: StatsState; dir: Directory; rows: FeedRow[] }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { id = '' } = useParams()
  const now = Date.now()
  const s = dir.staff.get(id)
  const d = useMemo(() => doctorStatsOf(stats.rows, id, now), [stats.rows, id, now])
  const mine = useMemo(() => rows.filter((r) => r.staff_id === id && !r.quarantined), [rows, id])
  const alerts = dir.alerts.filter((a) => a.staff_id === id)
  const back = (
    <Link to="/admin/doctors" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 15, fontWeight: 600, color: C.ink, textDecoration: 'none', alignSelf: 'flex-start' }}>
      <ChevronLeft size={18} strokeWidth={2} aria-hidden />
      {t('a.doc.back')}
    </Link>
  )
  if (!s) return <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>{back}<Empty title={t('a.doc.notFound')} /></div>
  const dep = s.department_id ? dir.departments.get(s.department_id)?.name : ''

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {back}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 48px', alignItems: 'flex-end' }}>
        <div style={{ flex: '1 1 360px', minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(30px, 5vw, 40px)', fontWeight: 600, lineHeight: 1.15 }}>{s.full_name}</h1>
          <span style={{ fontSize: 17, color: C.muted }}>{[s.position, dep].filter(Boolean).join(' · ')}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
          <span style={{ fontSize: d.rating === null ? 28 : 'clamp(64px, 10vw, 96px)', fontWeight: 300, lineHeight: 0.9, ...num }}>{d.rating === null ? t('a.doc.few') : d.rating.toFixed(1)}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingBottom: 6 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{t('a.doc.ratingTitle')}</span>
            <Trend value={d.trend} />
            <span style={{ fontSize: 14, color: C.muted }}>{t('a.doc.basedOn', { n: d.reviews })}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'stretch' }}>
        <section style={{ ...glass, flex: '1 1 320px', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('a.doc.distribution')}</h2>
          <Distribution d={d} />
        </section>
        <section style={{ ...glass, flex: '1 1 320px', padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('a.doc.alertHistory')}</h2>
          {alerts.length === 0 && <span style={{ color: C.muted }}>{t('a.doc.noAlerts')}</span>}
          {alerts.map((a) => (
            <div key={a.id} style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '10px 0', borderTop: `1px solid ${C.line}` }}>
              <span style={{ fontSize: 13, color: C.muted }}>{new Date(a.created_at).toLocaleDateString(lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-GB' : 'uz-UZ')}</span>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{t('a.doc.alertText', { n: a.payload.negative30d ?? 0 })}</span>
              <span style={{ fontSize: 14, color: C.muted }}>{a.kind === 'negative_threshold_director' ? t('a.doc.sentDirector') : t('a.doc.sentChief')}</span>
            </div>
          ))}
        </section>
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
          {t('a.doc.reviews')} <span style={{ fontWeight: 400, color: C.muted }}>· {mine.length}</span>
        </h2>
        {mine.slice(0, 30).map((r) => (
          <Link key={r.id} to={`/admin?id=${r.id}`} className="admin-row" style={{ ...rowStyle, textDecoration: 'none' }}>
            <span style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.analysis.title}</span>
              <span style={{ fontSize: 14, color: C.muted }}>{timeAgo(t, r.created_at, now)}</span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <ToneChip tone={toneOf(r)} />
              <TrustMeter value={r.analysis.credibility} />
              <CategoryChip category={r.analysis.category} />
              <StatusChip status={r.status} />
            </span>
          </Link>
        ))}
      </section>
    </div>
  )
}
