import { AlertTriangle, ArrowRight, TrendingDown } from 'lucide-react'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import type { FeedRow } from '@/features/admin/feed'
import { whereLabel, type Directory } from '@/features/admin/useDirectory'
import { C, timeAgo, toneOf } from '@/features/admin/ui'

export type AttentionItem =
  | { id: string; kind: 'feedback'; title: string; meta: string; at: string }
  | { id: string; kind: 'alert'; staffId: string; title: string; meta: string; at: string }

export function buildAttention(rows: FeedRow[], dir: Directory, t: TFunction, now: number): AttentionItem[] {
  const feedback = rows
    .filter((r) => !r.quarantined && toneOf(r) === 'critical' && r.status === 'new')
    .slice(0, 6)
    .map((r) => ({
      id: r.id,
      kind: 'feedback' as const,
      title: r.analysis.title,
      meta: [whereLabel(dir, r), timeAgo(t, r.created_at, now)].filter(Boolean).join(' · '),
      at: r.created_at,
    }))
  const alerts = dir.alerts
    .filter((a) => !a.read_at && a.staff_id)
    .slice(0, 3)
    .map((a) => ({
      id: a.id,
      kind: 'alert' as const,
      staffId: a.staff_id ?? '',
      title: t('a.feed.negatives', { name: dir.staff.get(a.staff_id ?? '')?.full_name ?? '', n: a.payload.negative30d ?? 0 }),
      meta: `${t('a.feed.escalation')} · ${timeAgo(t, a.created_at, now)}`,
      at: a.created_at,
    }))
  return [...feedback, ...alerts].sort((x, y) => y.at.localeCompare(x.at))
}

export function AttentionBlock({
  items,
  onItem,
  onAll,
  limit = 3,
}: {
  items: AttentionItem[]
  onItem: (item: AttentionItem) => void
  onAll?: () => void
  limit?: number
}) {
  const { t } = useTranslation()
  if (!items.length) return null
  return (
    <section aria-label={t('a.feed.attention')} style={{ borderRadius: 24, background: C.white, color: C.ink, border: '2px solid #FDCC0D', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('a.feed.attention')}</h2>
          <span style={{ fontSize: 32, fontWeight: 300, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{items.length}</span>
        </div>
        {onAll && (
          <button type="button" onClick={onAll} style={{ border: 'none', background: 'transparent', color: C.ink, fontFamily: 'inherit', fontSize: 15, fontWeight: 600, textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>
            {t('a.feed.all')}
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 12 }}>
        {items.slice(0, limit).map((a) => (
          <button
            key={a.id}
            type="button"
            className="admin-focus"
            onClick={() => onItem(a)}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, background: 'transparent', minWidth: 0, border: '1px solid #FDCC0D', color: C.ink, fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer' }}
          >
            <span style={{ flex: 'none', width: 40, height: 40, borderRadius: 999, background: '#FFF4C4', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              {a.kind === 'feedback' ? <AlertTriangle size={18} color="#D64541" strokeWidth={2} aria-hidden /> : <TrendingDown size={18} color="#D64541" strokeWidth={2} aria-hidden />}
            </span>
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 15, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.title}</span>
              <span style={{ fontSize: 13, opacity: 0.75, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.meta}</span>
            </span>
            <span aria-hidden style={{ flex: 'none', width: 40, height: 40, borderRadius: 999, background: '#FDCC0D', color: '#051F44', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowRight size={18} strokeWidth={2} />
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
