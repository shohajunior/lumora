import { useMemo, useState } from 'react'
import { AlertTriangle, Bell, ShieldAlert, TrendingDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Lang } from '@/i18n/detect'
import { titleOf } from '@/lib/analysisTitle'
import type { FeedRow } from '@/features/admin/feed'
import { whereLabel, type Directory } from '@/features/admin/useDirectory'
import { C, Empty, glass, pillButton, timeAgo, toneOf } from '@/features/admin/ui'

type Tab = 'all' | 'escalations' | 'system'

type Item = {
  id: string
  group: 'escalations' | 'system'
  unread: boolean
  critical: boolean
  at: string
  title: string
  body?: string
  audience?: string
  link?: { to: string; label: string }
  icon: 'trend' | 'alert' | 'shield'
}

export function Alerts({ dir, rows, onMarkAll }: { dir: Directory; rows: FeedRow[]; onMarkAll: () => void }) {
  const { t, i18n } = useTranslation()
  const [tab, setTab] = useState<Tab>('all')
  const now = Date.now()

  const items = useMemo<Item[]>(() => {
    const esc: Item[] = dir.alerts.map((a) => {
      const director = a.kind === 'negative_threshold_director'
      const name = dir.staff.get(a.staff_id ?? '')?.full_name ?? ''
      const n = a.payload.negative30d ?? 0
      return {
        id: a.id,
        group: 'escalations',
        unread: !a.read_at,
        critical: director,
        at: a.created_at,
        title: t(director ? 'a.al.directorText' : 'a.al.chiefText', { name, n }),
        audience: director ? t('a.al.forDirector') : t('a.al.forChief'),
        link: a.staff_id ? { to: `/admin/doctors/${a.staff_id}`, label: t('a.al.viewDoctor') } : undefined,
        icon: 'trend',
      }
    })
    const critical: Item[] = rows
      .filter((r) => !r.quarantined && toneOf(r) === 'critical' && r.status === 'new' && now - new Date(r.created_at).getTime() < 86400_000)
      .slice(0, 5)
      .map((r) => ({
        id: `c-${r.id}`,
        group: 'system',
        unread: false,
        critical: true,
        at: r.created_at,
        title: t('a.al.newCritical'),
        body: [titleOf(r.analysis, i18n.language as Lang), whereLabel(dir, r)].filter(Boolean).join(' · '),
        link: { to: `/admin?id=${r.id}`, label: t('a.al.viewFeed') },
        icon: 'alert',
      }))
    const pending = rows.filter((r) => r.quarantined && r.quarantine_reason !== 'rejected')
    const q: Item[] =
      pending.length > 0
        ? [{ id: 'quarantine', group: 'system', unread: false, critical: false, at: pending[0]!.created_at, title: t('a.al.quarantinePending', { n: pending.length }), link: { to: '/admin/quarantine', label: t('a.nav.quarantine') }, icon: 'shield' }]
        : []
    return [...esc, ...critical, ...q].sort((x, y) => y.at.localeCompare(x.at))
  }, [dir, rows, t, i18n.language, now])

  const shown = items.filter((i) => tab === 'all' || i.group === tab)
  const unread = items.filter((i) => i.unread).length
  const open = items.filter((i) => i.group === 'escalations').length
  const count = (g: Tab) => (g === 'all' ? items.length : items.filter((i) => i.group === g).length)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h1 style={{ margin: 0, fontSize: 40, fontWeight: 300, lineHeight: 1.15 }}>{t('a.al.title')}</h1>
          <span style={{ fontSize: 15, color: C.muted }}>{t('a.al.summary', { open, unread })}</span>
        </div>
        <button type="button" onClick={onMarkAll} disabled={unread === 0} style={{ ...pillButton, opacity: unread === 0 ? 0.5 : 1 }}>
          {t('a.al.markAll')}
        </button>
      </div>

      <div role="tablist" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(['all', 'escalations', 'system'] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            style={{ ...pillButton, background: tab === k ? C.green : C.white, color: tab === k ? C.onGreen : C.ink, border: tab === k ? 'none' : `1px solid ${C.line}` }}
          >
            {t(`a.al.${k}`)} <span style={{ fontVariantNumeric: 'tabular-nums', opacity: 0.8 }}>{count(k)}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <Empty title={t('a.al.empty')}>
          <Bell size={32} strokeWidth={1.5} color={C.muted} aria-hidden />
        </Empty>
      )}

      {shown.map((i) => {
        const Icon = i.icon === 'trend' ? TrendingDown : i.icon === 'alert' ? AlertTriangle : ShieldAlert
        return (
          <article key={i.id} style={{ ...glass, padding: '16px 20px', display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap', position: 'relative', overflow: 'hidden' }}>
            {i.critical && <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: C.crit }} />}
            <span style={{ flex: 'none', width: 40, height: 40, borderRadius: 999, background: C.white, border: `1px solid ${C.line}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={18} strokeWidth={1.75} color={i.critical ? C.crit : C.muted} aria-hidden />
            </span>
            <div style={{ flex: '1 1 260px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 13, color: C.muted }}>
                {i.audience && <span style={{ height: 24, padding: '0 10px', borderRadius: 999, background: C.honeyLight, color: C.ink, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>{i.audience}</span>}
                <span>{timeAgo(t, i.at, now)}</span>
                {i.unread && <span aria-hidden style={{ width: 8, height: 8, borderRadius: 999, background: C.honey }} />}
              </div>
              <span style={{ fontSize: 17, fontWeight: 600 }}>{i.title}</span>
              {i.body && <span style={{ fontSize: 15, color: C.muted }}>{i.body}</span>}
            </div>
            {i.link && (
              <Link to={i.link.to} style={{ ...pillButton, alignSelf: 'center' }}>
                {i.link.label}
              </Link>
            )}
          </article>
        )
      })}
    </div>
  )
}
