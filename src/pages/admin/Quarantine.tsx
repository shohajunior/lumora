import { useMemo, useState } from 'react'
import { ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { FeedRow } from '@/features/admin/feed'
import { decideQuarantine } from '@/features/admin/adminApi'
import { groupQuarantine } from '@/features/admin/stats'
import { whereLabel, type Directory } from '@/features/admin/useDirectory'
import { C, Empty, glass, greenButton, pillButton } from '@/features/admin/ui'

const time = (iso: string) => new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })

export function Quarantine({ rows, dir, status, moderator = false }: { rows: FeedRow[]; dir: Directory; status: 'loading' | 'live' | 'error'; moderator?: boolean }) {
  const { t, i18n } = useTranslation()
  const [busy, setBusy] = useState<string | null>(null)
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [error, setError] = useState(false)

  const pending = useMemo(() => rows.filter((r) => r.quarantined && r.quarantine_reason !== 'rejected' && !hidden.has(r.id)), [rows, hidden])
  const rejected = useMemo(() => rows.filter((r) => r.quarantined && r.quarantine_reason === 'rejected'), [rows])
  const groups = useMemo(() => groupQuarantine(pending), [pending])

  const decide = async (key: string, ids: string[], action: 'restore' | 'reject') => {
    setBusy(key)
    setError(false)
    try {
      const results = await Promise.allSettled(ids.map((id) => decideQuarantine(id, action)))
      const done = ids.filter((_, i) => results[i]?.status === 'fulfilled')
      if (done.length) setHidden((h) => new Set([...h, ...done]))
      if (done.length < ids.length) setError(true)
    } finally {
      setBusy(null)
    }
  }

  const reasonText = (reason: string) => {
    const codes = reason.split(',').filter(Boolean)
    const known = codes.filter((c) => t(`a.q.reasons.${c}`, { defaultValue: '' }) !== '')
    return (known.length ? known : ['other']).map((c) => t(`a.q.reasons.${c}`)).join(' ')
  }

  const dayLabel = (iso: string) => {
    const d = new Date(iso)
    return d.toDateString() === new Date().toDateString() ? t('a.ov.today') : d.toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : i18n.language === 'en' ? 'en-GB' : 'uz-UZ', { day: 'numeric', month: 'long' })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 style={{ margin: 0, fontSize: 40, fontWeight: 300, lineHeight: 1.15 }}>{moderator ? t('a.q.modTitle') : t('a.q.title')}</h1>
        <span style={{ fontSize: 15, color: C.muted, maxWidth: 720 }}>{moderator ? t('a.q.modLead') : t('a.q.lead')}</span>
      </div>

      {error && (
        <span role="alert" style={{ fontSize: 15, fontWeight: 600, color: C.crit }}>
          {t('a.q.failed')}
        </span>
      )}

      {status === 'loading' && rows.length === 0 && <div className="skeleton" style={{ ...glass, height: 200 }} />}

      {status !== 'loading' && groups.length === 0 && (

        <Empty title={moderator ? t('a.q.modEmptyTitle') : t('a.q.emptyTitle')} body={moderator ? t('a.q.modEmptyBody') : t('a.q.emptyBody')} />
      )}

      {groups.map((g) => {
        const first = g.rows[0]!
        const last = g.rows[g.rows.length - 1]!
        const ids = g.rows.map((r) => r.id)
        const working = busy === g.key
        return (
          <section key={g.key} style={{ ...glass, padding: 'clamp(16px, 3vw, 24px)', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 20, fontWeight: 600 }}>
                  <ShieldAlert size={22} strokeWidth={1.75} color={C.crit} aria-hidden />
                  {g.kind === 'burst' ? t('a.q.suspicious') : t('a.q.title')}
                </span>
                <span style={{ fontSize: 15, color: C.muted }}>{t('a.q.countAt', { where: whereLabel(dir, first) || '—', n: g.rows.length })}</span>
              </div>
              <span style={{ fontSize: 14, color: C.muted, fontVariantNumeric: 'tabular-nums' }}>
                {t('a.q.range', { day: dayLabel(first.created_at), from: time(first.created_at), to: time(last.created_at) })}
              </span>
            </div>

            <div style={{ padding: 16, borderRadius: 16, background: C.honeyLight, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{t('a.q.why')}</span>
              <span style={{ fontSize: 15 }}>{reasonText(g.reason)}</span>
            </div>

            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
              {g.rows.map((r) => (
                <li key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: `1px solid ${C.line}`, fontSize: 15 }}>
                  <span style={{ flex: 'none', width: 48, color: C.muted, fontVariantNumeric: 'tabular-nums' }}>{time(r.created_at)}</span>
                  <span style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.analysis.title}</span>
                  <span style={{ flex: 'none', fontSize: 13, color: C.muted }}>
                    {t('a.q.trust')} <b style={{ color: C.ink, fontVariantNumeric: 'tabular-nums' }}>{r.analysis.credibility}</b>
                  </span>
                </li>
              ))}
            </ul>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" disabled={working} onClick={() => void decide(g.key, ids, 'restore')} style={{ ...greenButton, opacity: working ? 0.6 : 1 }}>
                {moderator ? t('a.q.approve') : t('a.q.restore')}
              </button>
              <button type="button" disabled={working} onClick={() => void decide(g.key, ids, 'reject')} style={{ ...pillButton, opacity: working ? 0.6 : 1 }}>
                {t('a.q.reject')}
              </button>
            </div>
          </section>
        )
      })}

      {rejected.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600, color: C.muted }}>
            {t('a.q.rejected')} · {rejected.length}
          </h2>
          {rejected.slice(0, 10).map((r) => (
            <div key={r.id} style={{ ...glass, padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'center', fontSize: 15 }}>
              <span style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.analysis.title}</span>
              <span style={{ flex: 'none', height: 28, padding: '0 10px', borderRadius: 999, border: `1px solid ${C.muted}`, fontSize: 13, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>{t('a.q.rejected')}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
