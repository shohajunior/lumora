import { lazy, Suspense, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { ArrowUpDown, ChevronDown, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Select } from '@/components/Select'
import { NurseBee } from '@/components/mascot/NurseBee'
import type { Lang } from '@/i18n/detect'
import { titleOf } from '@/lib/analysisTitle'
import type { FeedRow } from '@/features/admin/feed'
import { departmentOf, whereLabel, type Directory } from '@/features/admin/useDirectory'
import { C, CategoryChip, Empty, StatusChip, ToneChip, TrustMeter, glass, greenButton, pillButton, timeAgo, toneOf } from '@/features/admin/ui'
import { AttentionBlock, buildAttention } from './Attention'
const FeedbackPanel = lazy(() => import('./FeedbackPanel').then((m) => ({ default: m.FeedbackPanel })))

type Filters = { days: number; department: string; doctor: string; urgency: string; status: string; q: string; oldest: boolean }

const initial: Filters = { days: 7, department: '', doctor: '', urgency: '', status: '', q: '', oldest: false }

function FilterSelect({
  label,
  value,
  shown,
  options,
  onChange,
}: {
  label: string
  value: string
  shown: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
}) {
  const active = value !== '' && value !== '7'
  return (
    <Select
      value={value}
      label={label}
      options={options}
      onChange={onChange}
      menuMinWidth={200}
      style={{ ...pillButton, padding: '0 12px 0 16px', gap: 6, background: active ? C.greenLight : C.white }}
    >
      {({ open }) => (
        <>
          <span>{shown}</span>
          <ChevronDown size={16} strokeWidth={2} aria-hidden className="sel-chevron" data-open={open} />
        </>
      )}
    </Select>
  )
}

export const rowStyle: CSSProperties = {
  ...glass,
  position: 'relative',
  overflow: 'hidden',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '12px 20px',
  padding: '16px 20px 16px 24px',
  color: C.ink,
  textAlign: 'left',
  fontFamily: 'inherit',
  fontSize: 15,
  cursor: 'pointer',
  width: '100%',
  boxSizing: 'border-box',
}

export function Feed({
  rows,
  dir,
  status,
  mode = 'feed',
  openId,
  onOpen,
  initialDept = '',
}: {
  rows: FeedRow[]
  dir: Directory
  status: 'loading' | 'live' | 'error'
  mode?: 'feed' | 'quarantine'
  openId: string | null
  onOpen: (id: string | null) => void
  initialDept?: string
}) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const [f, setF] = useState<Filters>({ ...initial, department: initialDept, days: initialDept ? 30 : initial.days })
  const [now, setNow] = useState(() => Date.now())
  const set = (patch: Partial<Filters>) => setF((cur) => ({ ...cur, ...patch }))

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(id)
  }, [])

  const scoped = useMemo(() => rows.filter((r) => (mode === 'quarantine' ? r.quarantined : !r.quarantined)), [rows, mode])

  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase()
    const from = f.days ? now - f.days * 86400000 : 0
    const out = scoped.filter((r) => {
      if (from && new Date(r.created_at).getTime() < from) return false
      if (f.department && departmentOf(dir, r) !== f.department) return false
      if (f.doctor && r.staff_id !== f.doctor) return false
      if (f.urgency && toneOf(r) !== f.urgency) return false
      if (f.status && r.status !== f.status) return false
      if (q) {
        const a = r.analysis
        const hay = [a.title, titleOf(a, lang), a.summary, a.translations[lang], whereLabel(dir, r)].join(' ').toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    return f.oldest ? [...out].reverse() : out
  }, [scoped, f, dir, lang, now])

  const attention = useMemo(() => (mode === 'feed' ? buildAttention(scoped, dir, t, now) : []), [scoped, dir, t, now, mode])

  const doctors = [...dir.staff.values()].sort((a, b) => a.full_name.localeCompare(b.full_name))
  const departments = [...dir.departments.values()].sort((a, b) => a.name.localeCompare(b.name))
  const any = t('a.feed.any')
  const open = openId ? rows.find((r) => r.id === openId) ?? null : null

  return (
    <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <AttentionBlock
          items={attention}
          onItem={(a) => (a.kind === 'feedback' ? onOpen(a.id) : set({ doctor: a.staffId, days: 30, urgency: '', status: '' }))}
          onAll={() => set({ urgency: 'critical', status: 'new', days: 0 })}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <FilterSelect
            label={t('a.feed.period')}
            value={String(f.days)}
            shown={`${t('a.feed.period')}: ${f.days ? t('a.feed.days', { n: f.days }) : t('a.feed.allTime')}`}
            options={[1, 7, 30].map((n) => ({ value: String(n), label: t('a.feed.days', { n }) })).concat({ value: '0', label: t('a.feed.allTime') })}
            onChange={(v) => set({ days: Number(v) })}
          />
          <FilterSelect
            label={t('a.feed.department')}
            value={f.department}
            shown={`${t('a.feed.department')}: ${f.department ? dir.departments.get(f.department)?.name ?? '' : any}`}
            options={[{ value: '', label: any }, ...departments.map((d) => ({ value: d.id, label: d.name }))]}
            onChange={(v) => set({ department: v })}
          />
          <FilterSelect
            label={t('a.feed.doctor')}
            value={f.doctor}
            shown={f.doctor ? dir.staff.get(f.doctor)?.full_name ?? t('a.feed.doctor') : t('a.feed.doctor')}
            options={[{ value: '', label: any }, ...doctors.map((d) => ({ value: d.id, label: d.full_name }))]}
            onChange={(v) => set({ doctor: v })}
          />
          <FilterSelect
            label={t('a.feed.urgency')}
            value={f.urgency}
            shown={f.urgency ? t(`a.sentiment.${f.urgency}`) : t('a.feed.urgency')}
            options={[{ value: '', label: any }, ...(['critical', 'negative', 'neutral', 'positive'] as const).map((v) => ({ value: v, label: t(`a.sentiment.${v}`) }))]}
            onChange={(v) => set({ urgency: v })}
          />
          <FilterSelect
            label={t('a.feed.status')}
            value={f.status}
            shown={f.status ? t(`a.status.${f.status}`) : t('a.feed.status')}
            options={[{ value: '', label: any }, ...(['new', 'in_progress', 'resolved'] as const).map((v) => ({ value: v, label: t(`a.status.${v}`) }))]}
            onChange={(v) => set({ status: v })}
          />
          <div style={{ flex: '1 1 40px' }} />
          <label style={{ flex: '1 1 220px', maxWidth: 320, height: 40, borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', boxSizing: 'border-box' }}>
            <Search size={18} strokeWidth={1.75} color={C.muted} aria-hidden />
            <input
              type="search"
              aria-label={t('a.feed.search')}
              placeholder={t('a.feed.search')}
              value={f.q}
              onChange={(e) => set({ q: e.target.value })}
              style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'inherit', fontSize: 15, color: C.ink }}
            />
          </label>
        </div>

        <section aria-label={t('a.feed.title')} className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
              {mode === 'quarantine' ? t('a.nav.quarantine') : t('a.feed.title')}{' '}
              <span style={{ fontWeight: 400, color: C.muted, fontVariantNumeric: 'tabular-nums' }}>· {list.length}</span>
            </h2>
            <button
              type="button"
              onClick={() => set({ oldest: !f.oldest })}
              style={{ height: 40, padding: '0 12px', border: 'none', background: 'transparent', fontFamily: 'inherit', fontSize: 15, fontWeight: 600, color: C.ink, display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
            >
              {f.oldest ? t('a.feed.oldest') : t('a.feed.newest')}
              <ArrowUpDown size={16} strokeWidth={2} aria-hidden />
            </button>
          </div>

          {status === 'error' && <Empty title={t('a.feed.loadError')} />}
          {status === 'loading' && rows.length === 0 && [0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ ...glass, height: 88 }} />)}
          {status !== 'loading' && status !== 'error' && list.length === 0 && scoped.length > 0 && <Empty title={t('a.feed.nothingFound')} />}
          {status !== 'loading' && status !== 'error' && scoped.length === 0 && mode === 'feed' && (
            <Empty
              title={t('a.empty.feedTitle')}
              body={t('a.empty.feedBody')}
              action={
              <Link to="/admin/qr" style={{ ...greenButton, height: 48, display: 'inline-flex', alignItems: 'center', textDecoration: 'none', marginTop: 8 }}>
                {t('a.empty.feedAction')}
              </Link>
              }
            >
              <NurseBee pose="korsatmoqda" />
            </Empty>
          )}

          {list.map((r) => {
            const tone = toneOf(r)
            const fresh = now - new Date(r.created_at).getTime() < 5 * 60000
            const selected = r.id === openId
            return (
              <button
                key={r.id}
                type="button"
                className="admin-row"
                aria-current={selected || undefined}
                onClick={() => onOpen(selected ? null : r.id)}
                style={{ ...rowStyle, outline: selected ? `2px solid ${C.green}` : undefined }}
              >
                {tone === 'critical' && <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: C.crit }} />}
                <span style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    {fresh && (
                      <span style={{ flex: 'none', height: 24, padding: '0 10px', borderRadius: 999, background: C.greenLight, fontSize: 13, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>
                        {t('a.feed.justNow')}
                      </span>
                    )}
                    <span style={{ fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{titleOf(r.analysis, lang)}</span>
                  </span>
                  <span style={{ fontSize: 14, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {[whereLabel(dir, r), timeAgo(t, r.created_at, now)].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <span style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <ToneChip tone={tone} />
                  <TrustMeter value={r.analysis.credibility} />
                  <CategoryChip category={r.analysis.category} />
                  {r.entry === 'web' && <span style={{ flex: 'none', height: 32, padding: '0 12px', borderRadius: 999, border: `1px dashed ${C.muted}`, fontSize: 13, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>{t('a.status.noqr')}</span>}
                  <StatusChip status={r.status} quarantined={r.quarantined} />
                </span>
              </button>
            )
          })}
        </section>
      </div>
      {open && (
        <Suspense fallback={null}>
          <FeedbackPanel key={open.id} row={open} dir={dir} onClose={() => onOpen(null)} />
        </Suspense>
      )}
    </div>
  )
}
