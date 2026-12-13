import { useState } from 'react'
import { ChevronDown, PenLine, ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Select } from '@/components/Select'
import { localizeLabel } from '@/lib/localize'
import { C, glass } from '@/features/admin/ui'

export type ReviewTarget = { kind: 'place' | 'staff'; ref: string; label: string }

export function ReviewFromHome({ targets }: { targets: ReviewTarget[] }) {
  const { t } = useTranslation()
  const [gate, setGate] = useState(false)
  const [value, setValue] = useState(() => (targets[0] ? `${targets[0].kind}:${targets[0].ref}` : ''))
  if (!targets.length) return null

  const options = targets.map((x) => ({ value: `${x.kind}:${x.ref}`, label: localizeLabel(x.label), hint: x.kind === 'staff' ? t('w.review.doctor') : t('w.review.place') }))

  return (
    <section id="review" style={{ ...glass, padding: 'clamp(20px, 4vw, 32px)', display: 'flex', flexDirection: 'column', gap: 16, marginTop: -40 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <PenLine size={22} strokeWidth={1.75} color={C.ink} aria-hidden />
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>{t('w.review.title')}</h2>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: '1 1 320px', minWidth: 0, display: 'flex' }}>
          <Select
            value={value}
            label={t('w.review.pick')}
            fullWidth
            onChange={setValue}
            options={options}
            style={{ height: 52, width: '100%', boxSizing: 'border-box', padding: '0 14px 0 18px', borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, color: C.ink, fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, cursor: 'pointer' }}
          >
            {({ open, selected }) => (
              <>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selected?.label ?? t('w.review.pick')}</span>
                <ChevronDown size={18} strokeWidth={2} aria-hidden className="sel-chevron" data-open={open} />
              </>
            )}
          </Select>
        </div>
        <button
          type="button"
          disabled={!value}
          onClick={() => setGate(true)}
          style={{ flex: 'none', height: 52, padding: '0 28px', borderRadius: 999, border: 'none', background: C.green, color: C.onGreen, fontFamily: 'inherit', fontSize: 17, fontWeight: 600, cursor: 'pointer' }}
        >
          {t('w.review.go')}
        </button>
      </div>
      {gate && (
        <div role="dialog" aria-label={t('w.review.gateTitle')} className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 20, borderRadius: 20, background: C.mist, border: `1px solid ${C.line}` }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 17, fontWeight: 600 }}>
            <ShieldCheck size={20} strokeWidth={1.75} color={C.ink} aria-hidden />
            {t('w.review.gateTitle')}
          </span>
          <span style={{ fontSize: 15, color: C.muted }}>{t('w.review.gateBody')}</span>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" disabled title={t('w.review.soon')} style={{ height: 52, padding: '0 22px', borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, color: C.muted, fontFamily: 'inherit', fontSize: 16, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 10, cursor: 'not-allowed' }}>
              {t('w.review.myid')}
              <span style={{ height: 22, padding: '0 8px', borderRadius: 999, background: C.honeyLight, color: C.ink, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>{t('w.review.soon')}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
