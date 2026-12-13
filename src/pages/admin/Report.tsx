import { useEffect, useState, type CSSProperties } from 'react'
import { Loader2, Printer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Lang } from '@/i18n/detect'
import { AdminApiError, fetchReport, requestReport, type WeeklyReport } from '@/features/admin/adminApi'
import { NurseBee } from '@/components/mascot/NurseBee'
import { C, Empty, glass, greenButton, pillButton } from '@/features/admin/ui'

const num: CSSProperties = { fontVariantNumeric: 'tabular-nums' }

export function Report({ hospitalId, demo }: { hospitalId: string; demo?: WeeklyReport }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const [report, setReport] = useState<WeeklyReport | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<Set<number>>(new Set())

  useEffect(() => {
    let active = true
    setReport(null)
    setDone(new Set())

    fetchReport(lang)
      .then((saved) => active && setReport(saved))
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [hospitalId, lang])

  const generate = async () => {
    setBusy(true)
    setError(null)
    try {
      setReport(demo ?? (await requestReport(lang)))
      setDone(new Set())
    } catch (e) {
      setError(e instanceof AdminApiError && e.status === 429 ? t('a.rep.limit') : t('a.rep.failed'))
    } finally {
      setBusy(false)
    }
  }

  const fmt = (iso: string) => new Date(iso).toLocaleDateString(lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-GB' : 'uz-UZ', { day: 'numeric', month: 'long' })
  const cat = (c: string) => t(`a.category.${c}`, { defaultValue: c })
  const maxDyn = Math.max(1, ...(report?.dynamics ?? []).flatMap((d) => [d.thisWeek, d.prevWeek]))
  const few = report !== null && report.problems.length === 0 && report.actions.length === 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <NurseBee pose="avatar" size={72} />
            <h1 style={{ margin: 0, fontSize: 40, fontWeight: 300, lineHeight: 1.15 }}>{t('a.rep.title')}</h1>
          </div>
          <span style={{ fontSize: 15, color: C.muted, maxWidth: 720 }}>
            {report ? t('a.rep.sub', { from: fmt(report.from), to: fmt(report.to), n: report.total }) : t('a.rep.intro')}
          </span>
        </div>
        <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => void generate()} disabled={busy} style={{ ...greenButton, display: 'inline-flex', alignItems: 'center', gap: 8, opacity: busy ? 0.7 : 1 }}>
            {busy && <Loader2 size={18} className="animate-spin" aria-hidden />}
            {report ? t('a.rep.regenerate') : t('a.rep.generate')}
          </button>
          {report && !few && (
            <button type="button" onClick={() => window.print()} style={pillButton}>
              <Printer size={18} strokeWidth={1.75} aria-hidden />
              {t('a.rep.pdf')}
            </button>
          )}
        </div>
      </div>

      {busy && <span role="status" style={{ fontSize: 15, color: C.muted }}>{t('a.rep.loading')}</span>}
      {error && (
        <span role="alert" style={{ fontSize: 15, fontWeight: 600, color: C.crit }}>
          {error}
        </span>
      )}

      {few && <Empty title={t('a.rep.few')} />}

      {report && !few && (
        <>
          <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('a.rep.problemsN', { n: report.problems.length })}</h2>
            {report.problems.map((p, i) => {
              const change = p.count - p.prevCount
              return (
                <article key={i} style={{ ...glass, padding: '16px 20px', display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ flex: 'none', width: 32, fontSize: 28, fontWeight: 300, ...num }}>{i + 1}</span>
                  <div style={{ flex: '1 1 260px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: 17, fontWeight: 600 }}>{p.title}</span>
                    <span style={{ fontSize: 14, color: C.muted }}>{[p.where, cat(p.category)].filter(Boolean).join(' · ')}</span>
                    <span style={{ fontSize: 14 }}>{p.note}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                    <span style={{ fontSize: 15, fontWeight: 600 }}>{t('a.rep.reviewsN', { n: p.count })}</span>
                    {p.critical > 0 && <span style={{ fontSize: 13, color: C.crit, fontWeight: 600 }}>{t('a.rep.criticalN', { n: p.critical })}</span>}
                    <span style={{ fontSize: 13, color: change > 0 ? C.crit : C.muted, ...num }}>
                      {change > 0 ? '+' : change < 0 ? '−' : ''}
                      {Math.abs(change)} {change > 0 ? t('a.ov.up') : change < 0 ? t('a.ov.down') : t('a.ov.same')}
                    </span>
                  </div>
                </article>
              )
            })}
          </section>

          {report.dynamics.length > 0 && (
            <section style={{ ...glass, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('a.rep.dynamics')}</h2>
              <div style={{ display: 'flex', gap: 16, fontSize: 13, color: C.muted }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 4, background: C.green }} />
                  {t('a.rep.thisWeek')}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 4, background: C.faint }} />
                  {t('a.rep.prevWeek')}
                </span>
              </div>
              {report.dynamics.map((d) => (
                <div key={d.category} style={{ display: 'grid', gridTemplateColumns: 'minmax(90px, 140px) 1fr 70px', gap: 12, alignItems: 'center', fontSize: 15 }}>
                  <span style={{ fontWeight: 600 }}>{cat(d.category)}</span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span className="grow-x" style={{ height: 8, borderRadius: 999, background: C.green, width: `${Math.max(2, (d.thisWeek / maxDyn) * 100)}%` }} />
                    <span className="grow-x" style={{ height: 8, borderRadius: 999, background: C.faint, width: `${Math.max(2, (d.prevWeek / maxDyn) * 100)}%`, opacity: 0.7, ['--d' as string]: '60ms' }} />
                  </span>
                  <span style={{ textAlign: 'right', ...num }}>
                    <b>{d.thisWeek}</b> <span style={{ color: C.muted }}>/ {d.prevWeek}</span>
                  </span>
                </div>
              ))}
            </section>
          )}

          {report.actions.length > 0 && (
            <section style={{ padding: 24, borderRadius: 24, background: C.honeyLight, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('a.rep.actions')}</h2>
                <span style={{ fontSize: 14, color: C.muted, ...num }}>{t('a.rep.done', { done: done.size, total: report.actions.length })}</span>
              </div>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {report.actions.map((a, i) => (
                  <li key={i}>
                    <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={done.has(i)}
                        onChange={() =>
                          setDone((d) => {
                            const n = new Set(d)
                            if (n.has(i)) n.delete(i)
                            else n.add(i)
                            return n
                          })
                        }
                        style={{ flex: 'none', width: 20, height: 20, marginTop: 2, accentColor: C.green }}
                      />
                      <span style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: 16, fontWeight: 600, textDecoration: done.has(i) ? 'line-through' : undefined }}>{a.text}</span>
                        <span style={{ fontSize: 14, color: C.muted }}>{[a.owner, a.due].filter(Boolean).join(' · ')}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}
