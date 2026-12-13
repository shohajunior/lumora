import type { CSSProperties, ReactNode } from 'react'
import { AlertTriangle, Check, Frown, Meh, Smile } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import type { FeedRow } from './feed'

export const C = {
  ink: 'var(--a-ink)',
  muted: 'var(--a-muted)',
  line: 'var(--a-line)',
  green: 'var(--a-green)',
  greenMid: 'var(--a-green-mid)',
  greenLight: 'var(--a-green-light)',
  honey: 'var(--a-honey)',
  honeyLight: 'var(--a-honey-light)',
  paper: 'var(--a-paper)',
  mist: 'var(--a-mist)',
  crit: 'var(--a-crit)',
  white: 'var(--a-surface)',
  faint: 'var(--a-faint)',
  onGreen: '#051F44',
}

export const GRADIENT = 'var(--a-gradient)'
export const SHADOW = 'var(--a-shadow)'
export const SHADOW_LG = 'var(--a-shadow-lg)'

export const FONT = "'Manrope', sans-serif"

export const glass: CSSProperties = {
  background: 'var(--a-glass)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid var(--a-glass-border)',
  boxShadow: SHADOW,
  borderRadius: 24,
}

export const pillButton: CSSProperties = {
  flex: 'none',
  height: 40,
  padding: '0 16px',
  borderRadius: 999,
  border: `1px solid ${C.line}`,
  background: C.white,
  fontFamily: 'inherit',
  fontSize: 15,
  fontWeight: 600,
  color: C.ink,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  cursor: 'pointer',
  textDecoration: 'none',
}

export const iconButton: CSSProperties = {
  position: 'relative',
  flex: 'none',
  width: 40,
  height: 40,
  borderRadius: 999,
  border: `1px solid ${C.line}`,
  background: C.white,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  cursor: 'pointer',
  color: C.ink,
}

export const greenButton: CSSProperties = {
  height: 40,
  padding: '0 24px',
  borderRadius: 999,
  border: 'none',
  background: C.green,
  color: C.onGreen,
  fontFamily: 'inherit',
  fontSize: 15,
  fontWeight: 600,
  cursor: 'pointer',
}

const chipBase: CSSProperties = {
  flex: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  height: 32,
  padding: '0 12px',
  borderRadius: 999,
  fontSize: 13,
  fontWeight: 600,
  whiteSpace: 'nowrap',
}

export type Tone = 'critical' | 'negative' | 'neutral' | 'positive'

export function toneOf(row: Pick<FeedRow, 'analysis' | 'rating'>): Tone {
  const a = row.analysis
  if (a.urgency === 'critical' || a.urgency === 'high') return 'critical'
  if (row.rating <= 2 || a.sentiment <= -0.25) return 'negative'
  if (row.rating >= 4 && a.sentiment >= 0.2) return 'positive'
  return 'neutral'
}

const TONE: Record<Tone, { bg: string; icon: typeof AlertTriangle; color: string }> = {
  critical: { bg: 'var(--a-crit-bg)', icon: AlertTriangle, color: C.crit },
  negative: { bg: 'var(--a-neg-bg)', icon: Frown, color: 'var(--a-neg-text)' },
  neutral: { bg: 'var(--a-neu-bg)', icon: Meh, color: C.muted },
  positive: { bg: 'var(--a-pos-bg)', icon: Smile, color: C.greenMid },
}

export function ToneChip({ tone }: { tone: Tone }) {
  const { t } = useTranslation()
  const s = TONE[tone]
  const Icon = s.icon
  return (
    <span style={{ ...chipBase, padding: '0 12px 0 10px', background: s.bg }}>
      <Icon size={16} strokeWidth={2} color={s.color} aria-hidden />
      {t(`a.sentiment.${tone}`)}
    </span>
  )
}

export function CategoryChip({ category }: { category: string }) {
  const { t } = useTranslation()
  return <span style={{ ...chipBase, background: C.honeyLight }}>{t(`a.category.${category}`, { defaultValue: category })}</span>
}

export function StatusChip({ status, quarantined }: { status: FeedRow['status']; quarantined?: boolean }) {
  const { t } = useTranslation()
  if (quarantined) return <span style={{ ...chipBase, border: `1px solid ${C.muted}` }}>{t('a.status.quarantined')}</span>
  if (status === 'resolved')
    return (
      <span style={{ ...chipBase, background: C.green, color: C.onGreen }}>
        <Check size={14} strokeWidth={2.5} aria-hidden />
        {t('a.status.resolved')}
      </span>
    )
  if (status === 'in_progress') return <span style={{ ...chipBase, background: C.honey }}>{t('a.status.in_progress')}</span>
  return (
    <span
      style={{
        ...chipBase,
        padding: '0 10px',
        background: 'repeating-linear-gradient(135deg, var(--a-stripe-a) 0px, var(--a-stripe-a) 2px, var(--a-stripe-b) 2px, var(--a-stripe-b) 8.5px)',
        border: `1px solid ${C.line}`,
      }}
    >
      <span style={{ background: 'var(--a-chip-inner)', padding: '0 4px', borderRadius: 999 }}>{t('a.status.new')}</span>
    </span>
  )
}

export function TrustMeter({ value }: { value: number }) {
  const { t } = useTranslation()
  const low = value < 50
  return (
    <span style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, height: 32, padding: '0 4px' }} title={t('a.feed.trustFull')}>
      <span style={{ fontSize: 13, color: C.muted }}>{t('a.feed.trust')}</span>
      <span style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums', width: 22, textAlign: 'right' }}>{value}</span>
      <span style={{ width: 48, height: 6, borderRadius: 999, background: C.line, overflow: 'hidden', display: 'inline-block' }}>
        <span className="grow-x" style={{ display: 'block', width: `${value}%`, height: '100%', background: low ? C.faint : C.greenMid }} />
      </span>
    </span>
  )
}

export function timeAgo(t: TFunction, iso: string, now = Date.now()): string {
  const diff = Math.max(0, now - new Date(iso).getTime())
  const min = Math.floor(diff / 60000)
  if (min < 1) return t('a.feed.justNow')
  if (min < 60) return t('a.ago.min', { n: min })
  const h = Math.floor(min / 60)
  if (h < 24) return t('a.ago.hour', { n: h })
  const d = Math.floor(h / 24)
  return d === 1 ? t('a.ago.yesterday') : t('a.ago.day', { n: d })
}

export function Empty({ title, body, children, action }: { title: string; body?: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div style={{ ...glass, padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center' }}>
      {children}
      <span style={{ fontSize: 20, fontWeight: 600 }}>{title}</span>
      {body && <span style={{ fontSize: 15, color: C.muted, maxWidth: 440 }}>{body}</span>}
      {action}
    </div>
  )
}
