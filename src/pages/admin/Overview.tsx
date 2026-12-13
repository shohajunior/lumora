import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { ArrowRight, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import type { FeedRow } from '@/features/admin/feed'
import {
  deptStatsOf,
  deptTone,
  doctorStatsOf,
  overviewOf,
  topProblems,
  type StatRow,
} from '@/features/admin/stats'
import type { StatsState } from '@/features/admin/useStats'
import { departmentOf, type Directory } from '@/features/admin/useDirectory'
import { C, Empty, ToneChip, glass } from '@/features/admin/ui'
import { AttentionBlock, buildAttention } from './Attention'

const num: CSSProperties = { fontVariantNumeric: 'tabular-nums' }

function Delta({ value, unit = '', label }: { value: number | null; unit?: string; label: string }) {
  if (value === null) return <span style={{ fontSize: 13, color: C.muted }}>—</span>
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  return (
    <span style={{ fontSize: 13, color: C.muted, ...num }}>
      {sign}
      {Math.abs(value)}
      {unit} {label}
    </span>
  )
}

const diff = (a: number | null, b: number | null) => (a !== null && b !== null ? Math.round((a - b) * 10) / 10 : null)

function Kpi({ icon, value, title, note }: { icon: ReactNode; value: ReactNode; title: string; note: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
      <span style={{ width: 40, height: 40, borderRadius: 999, background: C.white, border: `1px solid ${C.line}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</span>
      <span style={{ fontSize: 'clamp(40px, 5vw, 56px)', fontWeight: 300, lineHeight: 1, ...num }}>{value}</span>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{title}</span>
      {note}
    </div>
  )
}

function StatusSplit({ split }: { split: { resolved: number; in_progress: number; new: number; rejected: number } }) {
  const { t } = useTranslation()
  const total = split.resolved + split.in_progress + split.new + split.rejected
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0)
  const base: CSSProperties = { height: 44, borderRadius: 999, fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', padding: '0 14px', boxSizing: 'border-box', ...num }
  const cell = (flex: number, label: string, node: ReactNode) => (
    <div style={{ flex: `${Math.max(flex, 4)} 1 0`, minWidth: 64, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 13, color: C.muted, whiteSpace: 'nowrap' }}>{label}</span>
      {node}
    </div>
  )
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {cell(split.resolved, t('a.status.resolved'), <span style={{ ...base, background: C.green, color: C.onGreen }}>{pct(split.resolved)}%</span>)}
      {cell(split.in_progress, t('a.status.in_progress'), <span style={{ ...base, background: C.honey, color: '#1E2A22' }}>{pct(split.in_progress)}%</span>)}
      {cell(
        split.new,
        t('a.status.new'),
        <span style={{ ...base, background: 'repeating-linear-gradient(135deg, var(--a-stripe-a) 0px, var(--a-stripe-a) 2px, var(--a-stripe-b) 2px, var(--a-stripe-b) 8.5px)', border: `1px solid ${C.line}`, color: C.ink }}>
          <span style={{ background: 'var(--a-chip-inner)', padding: '0 4px', borderRadius: 999 }}>{pct(split.new)}%</span>
        </span>,
      )}
      {cell(split.rejected, t('a.q.rejected'), <span style={{ ...base, border: `1px solid ${C.muted}` }}>{pct(split.rejected)}%</span>)}
    </div>
  )
}

function Card({ title, children, style }: { title?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <section style={{ ...glass, padding: 24, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0, ...style }}>
      {title && <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{title}</h2>}
      {children}
    </section>
  )
}

export function Overview({ stats, rows, dir, director }: { stats: StatsState; rows: FeedRow[]; dir: Directory; director: boolean }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const now = Date.now()
  const o = useMemo(() => overviewOf(stats.rows, stats.replies, now), [stats.rows, stats.replies, now])
  const deptOf = (r: StatRow) => departmentOf(dir, r)
  const attention = useMemo(() => buildAttention(rows, dir, t, now), [rows, dir, t, now])
  const days = t('a.ov.days', { returnObjects: true }) as string[]
  const dateLabel = new Date().toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : i18n.language === 'en' ? 'en-GB' : 'uz-UZ', { weekday: 'long', day: 'numeric', month: 'long' })

  const deptIds = [...dir.departments.keys()]
  const depts = useMemo(() => deptStatsOf(stats.rows, deptOf, deptIds, now), [stats.rows, dir, now])
  const problems = useMemo(() => topProblems(stats.rows, deptOf, now), [stats.rows, dir, now])
  const best = useMemo(() => {
    return [...dir.staff.values()]
      .map((s) => ({ s, d: doctorStatsOf(stats.rows, s.id, now) }))
      .filter((x) => x.d.rating !== null)
      .sort((a, b) => (b.d.rating ?? 0) - (a.d.rating ?? 0))[0]
  }, [stats.rows, dir, now])

  const maxDay = Math.max(1, ...o.days7.map((d) => d.count))
  const max30 = Math.max(1, ...o.days30.map((d) => d.count))
  const open = (id: string) => navigate(`/admin?id=${id}`)
  const catName = (c: string) => t(`a.category.${c}`, { defaultValue: c })

  if (!stats.ready) return <div className="skeleton" style={{ ...glass, height: 320 }} />
  if (!stats.rows.length) return <Empty title={t('a.ov.noData')} />

  if (director) {
    const escalations = dir.alerts.filter((a) => a.kind === 'negative_threshold_director')
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(30px, 5vw, 40px)', fontWeight: 300, lineHeight: 1.15 }}>{t('a.ov.helloDirector')}</h1>
          <span style={{ fontSize: 15, color: C.muted }}>{t('a.ov.subDirector')}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 16 }}>
          <Card>
            <Kpi icon={<Star size={18} strokeWidth={1.75} aria-hidden />} value={o.avg?.toFixed(1) ?? '—'} title={t('a.ov.hospitalRating')} note={<Delta value={diff(o.avg, o.avgPrev)} label={t('a.ov.vsPrev')} />} />
          </Card>
          <Card>
            <Kpi icon={<ArrowRight size={18} strokeWidth={1.75} aria-hidden />} value={o.total30} title={t('a.ov.reviews30')} note={<Delta value={o.total30 - o.totalPrev30} label={t('a.ov.vsPrev')} />} />
          </Card>
          <Card>
            <Kpi icon={<ArrowRight size={18} strokeWidth={1.75} aria-hidden />} value={`${o.resolvedPct}%`} title={t('a.ov.resolved')} note={<Delta value={o.resolvedPct - o.resolvedPrevPct} unit="%" label={t('a.ov.vsPrev')} />} />
          </Card>
        </div>

        <Card title={t('a.ov.problems')}>
          {problems.length === 0 && <span style={{ color: C.muted }}>{t('a.ov.noProblems')}</span>}
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
            {problems.map((p, i) => {
              const change = p.count - p.prevCount
              return (
                <li key={p.category} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0', borderTop: i ? `1px solid ${C.line}` : undefined, flexWrap: 'wrap' }}>
                  <span style={{ flex: 'none', width: 32, fontSize: 28, fontWeight: 300, ...num }}>{i + 1}</span>
                  <span style={{ flex: '1 1 240px', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: 17, fontWeight: 600 }}>{catName(p.category)}</span>
                    <span style={{ fontSize: 14, color: C.muted }}>{p.departments.map((d) => dir.departments.get(d)?.name).filter(Boolean).join(', ')}</span>
                  </span>
                  <span style={{ fontSize: 28, fontWeight: 300, ...num }}>{p.count}</span>
                  <span style={{ fontSize: 14, color: change > 0 ? C.crit : C.muted, minWidth: 90 }}>{change > 0 ? t('a.ov.up') : change < 0 ? t('a.ov.down') : t('a.ov.same')}</span>
                </li>
              )
            })}
          </ol>
        </Card>

        <section style={{ borderRadius: 24, background: C.white, color: C.ink, border: '2px solid #FDCC0D', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('a.ov.escalations')} · 15+</h2>
            <span style={{ fontSize: 32, fontWeight: 300, lineHeight: 1, ...num }}>{escalations.length}</span>
          </div>
          {escalations.length === 0 && <span style={{ fontSize: 15 }}>{t('a.ov.noEscalations')}</span>}
          {escalations.slice(0, 4).map((a) => (
            <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, border: '1px solid #FDCC0D', flexWrap: 'wrap' }}>
              <span style={{ flex: '1 1 260px', fontSize: 15, fontWeight: 600 }}>{t('a.al.directorText', { name: dir.staff.get(a.staff_id ?? '')?.full_name ?? '', n: a.payload.negative30d ?? 0 })}</span>
              {a.staff_id && (
                <Link to={`/admin/doctors/${a.staff_id}`} style={{ height: 40, padding: '0 16px', borderRadius: 999, background: '#FDCC0D', color: '#051F44', fontWeight: 600, fontSize: 15, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                  {t('a.ov.details')}
                </Link>
              )}
            </div>
          ))}
        </section>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 40px', alignItems: 'flex-end' }}>
        <div style={{ flex: '1 1 440px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <h1 style={{ margin: 0, fontSize: 'clamp(30px, 5vw, 40px)', fontWeight: 300, lineHeight: 1.15 }}>{t('a.ov.hello')}</h1>
            <span style={{ fontSize: 15, color: C.muted }}>{t('a.ov.sub', { date: dateLabel })}</span>
          </div>
          <StatusSplit split={o.split} />
        </div>
        <div style={{ flex: '1 1 440px', minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(110px, 100%), 1fr))', gap: 16 }}>
          <Kpi icon={<Star size={18} strokeWidth={1.75} aria-hidden />} value={o.avg?.toFixed(1) ?? '—'} title={t('a.ov.avg')} note={<Delta value={diff(o.avg, o.avgPrev)} label={t('a.ov.vsPrev')} />} />
          <Kpi icon={<ArrowRight size={18} strokeWidth={1.75} aria-hidden />} value={o.total30} title={t('a.ov.reviews30')} note={<Delta value={o.total30 - o.totalPrev30} label={t('a.ov.vsPrev')} />} />
          <Kpi
            icon={<ArrowRight size={18} strokeWidth={1.75} aria-hidden />}
            value={o.openCritical}
            title={t('a.ov.openCritical')}
            note={<span style={{ fontSize: 13, color: C.muted }}>{o.openCriticalOld ? t('a.ov.older12', { n: o.openCriticalOld }) : '—'}</span>}
          />
          <Kpi
            icon={<ArrowRight size={18} strokeWidth={1.75} aria-hidden />}
            value={o.avgResponseHours === null ? '—' : o.avgResponseHours}
            title={`${t('a.ov.response')}, ${t('a.ov.hours')}`}
            note={<span style={{ fontSize: 13, color: C.muted }}>{t('a.ov.target')}</span>}
          />
        </div>
      </div>

      <AttentionBlock
        items={attention}
        onItem={(a) => (a.kind === 'feedback' ? open(a.id) : navigate(`/admin/doctors/${a.staffId}`))}
        onAll={() => navigate('/admin')}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: 16 }}>
        <Card title={t('a.ov.week')}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontSize: 40, fontWeight: 300, lineHeight: 1, ...num }}>{o.total7}</span>
            <span style={{ fontSize: 14, color: C.muted }}>{t('a.ov.thisWeek')}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
            {o.days7.map((d, i) => {
              const today = i === o.days7.length - 1
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, justifyContent: 'flex-end', height: '100%' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, ...num }}>{d.count}</span>
                  <span className="grow-y" style={{ width: '100%', maxWidth: 28, height: `${Math.max(6, (d.count / maxDay) * 72)}px`, borderRadius: 8, background: today ? C.green : C.greenMid, opacity: today ? 1 : 0.55, ['--d' as string]: `${i * 40}ms` }} />
                  <span style={{ fontSize: 12, color: today ? C.ink : C.muted, fontWeight: today ? 700 : 400 }}>{days[d.date.getDay()]}</span>
                </div>
              )
            })}
          </div>
        </Card>

        <Card title={t('a.ov.response')}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontSize: 40, fontWeight: 300, lineHeight: 1, ...num }}>{o.avgResponseHours ?? '—'}</span>
            <span style={{ fontSize: 14, color: C.muted }}>{t('a.ov.hours')}</span>
          </div>
          <span style={{ height: 8, borderRadius: 999, background: C.line, overflow: 'hidden', display: 'block' }}>
            <span className="grow-x" style={{ display: 'block', width: `${Math.min(100, ((o.avgResponseHours ?? 0) / 8) * 100)}%`, height: '100%', background: (o.avgResponseHours ?? 0) <= 4 ? C.greenMid : C.honey }} />
          </span>
          <span style={{ fontSize: 14, color: C.muted }}>{t('a.ov.target')}</span>
        </Card>

        <Card title={t('a.ov.bestDoctor')}>
          {best ? (
            <Link to={`/admin/doctors/${best.s.id}`} style={{ display: 'flex', flexDirection: 'column', gap: 4, color: C.ink, textDecoration: 'none' }}>
              <span style={{ fontSize: 20, fontWeight: 600 }}>{best.s.full_name}</span>
              <span style={{ fontSize: 14, color: C.muted }}>{best.s.position}</span>
              <span style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: 40, fontWeight: 300, lineHeight: 1, ...num }}>{best.d.rating?.toFixed(1)}</span>
                <span style={{ fontSize: 14, color: C.muted }}>{t('a.ov.reviews30')}: {best.d.reviews}</span>
              </span>
            </Link>
          ) : (
            <span style={{ color: C.muted }}>{t('a.ov.noData')}</span>
          )}
        </Card>
      </div>

      <Card title={t('a.ov.daily')}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 140 }} role="img" aria-label={t('a.ov.daily')}>
          {o.days30.map((d, i) => (
            <div key={i} title={`${d.date.toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : i18n.language === 'en' ? 'en-GB' : 'uz-UZ')}: ${d.count}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 4, height: '100%' }}>
              {d.critical > 0 && <span style={{ width: 8, height: 8, borderRadius: 999, background: C.crit }} />}
              <span className="grow-y" style={{ width: '100%', height: `${Math.max(3, (d.count / max30) * 100)}px`, borderRadius: 4, background: C.greenMid, opacity: 0.8, ['--d' as string]: `${i * 12}ms` }} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: C.muted }}>
          <span>{o.days30[0]?.date.toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : i18n.language === 'en' ? 'en-GB' : 'uz-UZ', { day: 'numeric', month: 'short' })}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: C.crit }} />
            {t('a.ov.criticalDay')}
          </span>
          <span>{o.days30[29]?.date.toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : i18n.language === 'en' ? 'en-GB' : 'uz-UZ', { day: 'numeric', month: 'short' })}</span>
        </div>
      </Card>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('a.ov.departments')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 12 }}>
          {depts.map((d) => {
            const tone = deptTone(d)
            const name = dir.departments.get(d.id)?.name ?? ''
            const note = d.openCritical
              ? t('a.ov.openCriticalN', { n: d.openCritical })
              : tone === 'negative' && d.topCategory
                ? t('a.ov.aboutN', { n: d.topCategory.count, cat: catName(d.topCategory.category).toLowerCase() })
                : t('a.ov.reviewsN', { n: d.reviews })
            return (
              <Link key={d.id} to={`/admin?dept=${d.id}`} className="admin-row" style={{ ...glass, padding: 16, display: 'flex', alignItems: 'center', gap: 12, color: C.ink, textDecoration: 'none', flexWrap: 'wrap' }}>
                <span style={{ flex: '1 1 120px', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 17, fontWeight: 600 }}>{name}</span>
                  <span style={{ fontSize: 13, color: C.muted }}>{note}</span>
                </span>
                <span style={{ fontSize: 28, fontWeight: 300, ...num }}>{d.avg?.toFixed(1) ?? '—'}</span>
                <ToneChip tone={tone} />
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
