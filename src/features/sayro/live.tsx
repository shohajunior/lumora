import type { CSSProperties } from 'react'
import { Car, Droplets, Image as ImageIcon, Route, ShieldCheck, Terminal, UserRound, UtensilsCrossed, Waves } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Crowd, Photo, StatusChipData, StatusKind, Summary } from '../../../shared/places'
import { C, glass } from '@/features/admin/ui'

export const uzs = (n: number) => n.toLocaleString('en-US').replace(/,/g, ' ')

const chipBase: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  height: 34,
  padding: '0 12px',
  borderRadius: 999,
  fontSize: 14,
  fontWeight: 600,
  whiteSpace: 'nowrap',
  fontVariantNumeric: 'tabular-nums',
}

const kindIcon: Record<StatusKind, typeof Waves> = {
  pool: Waves,
  road: Route,
  water: Droplets,
  parking: Car,
  restaurant: UtensilsCrossed,
}

const goodState = new Set(['open', 'ok', 'clear'])

const clock = (iso: string, lang: string) =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang === 'ru' ? 'ru-RU' : 'uz-UZ', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))

export function DemoBadge({ label }: { label?: string }) {
  const { t } = useTranslation()
  return (
    <span style={{ ...chipBase, height: 26, padding: '0 10px', background: C.honeyLight, fontSize: 12, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
      {label ?? t('v.demo')}
    </span>
  )
}

export function PriceLine({ from, to }: { from: number; to: number }) {
  const { t } = useTranslation()
  return (
    <span style={{ fontSize: 16, fontWeight: 600, fontVariantNumeric: 'tabular-nums', display: 'inline-flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
      <span style={{ color: C.muted, fontWeight: 500, fontSize: 14 }}>{t('v.price.from')}</span>
      {uzs(from)}
      <span style={{ color: C.muted }}>–</span>
      {uzs(to)}
      <span style={{ color: C.muted, fontWeight: 500, fontSize: 14 }}>{t('v.price.perNight')}</span>
    </span>
  )
}

export function CrowdPill({ crowd }: { crowd: Crowd }) {
  const { t } = useTranslation()
  const tone = crowd.level === 'low' ? C.greenMid : crowd.level === 'medium' ? C.honey : C.crit
  return (
    <span style={{ ...chipBase, background: C.white, border: `1px solid ${C.line}` }}>
      <span style={{ width: 9, height: 9, borderRadius: 999, background: tone, flex: 'none' }} aria-hidden />
      {t(`v.crowd.${crowd.level}`)}
      <span style={{ color: C.muted, fontWeight: 500 }}>· {t('v.crowd.line', { visitors: crowd.last3h, minutes: crowd.minutesAgo })}</span>
    </span>
  )
}

export function StatusChips({ chips }: { chips: StatusChipData[] }) {
  const { t, i18n } = useTranslation()
  if (chips.length === 0) return null
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} aria-label={t('v.status.title')}>
      {chips.map((c) => {
        const Icon = kindIcon[c.kind]
        const good = goodState.has(c.state)
        return (
          <span
            key={`${c.kind}-${c.state}`}
            style={{ ...chipBase, background: good ? C.greenLight : 'var(--a-crit-bg)', color: good ? C.ink : C.crit, paddingLeft: 10 }}
            title={`${t(`v.status.by.${c.by}`)} · ${clock(c.at, i18n.language)}`}
          >
            <Icon size={15} strokeWidth={2} aria-hidden />
            {t(`v.status.${c.kind}.${c.state}`)}
          </span>
        )
      })}
    </div>
  )
}

export function TrustGap({ trust, gap }: { trust: number; gap: number }) {
  const { t } = useTranslation()
  const band = gap <= 15 ? 'match' : gap <= 35 ? 'some' : 'major'
  const gapTone = band === 'match' ? C.greenMid : band === 'some' ? C.honey : C.crit
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
      <div style={{ ...glass, padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
        <span style={{ fontSize: 13, color: C.muted }}>{t('v.trust')}</span>
        <span style={{ fontSize: 30, fontWeight: 300, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>
          {(trust / 10).toFixed(1)}
          <span style={{ fontSize: 16, color: C.muted, fontWeight: 500 }}> / 10</span>
        </span>
        <span style={{ height: 6, borderRadius: 999, background: C.line, overflow: 'hidden', marginTop: 4 }}>
          <span style={{ display: 'block', width: `${trust}%`, height: '100%', background: trust < 50 ? C.faint : C.greenMid }} />
        </span>
      </div>
      <div style={{ ...glass, padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
        <span style={{ fontSize: 13, color: C.muted }}>{t('v.gap')}</span>
        <span style={{ fontSize: 30, fontWeight: 300, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>
          {gap}
          <span style={{ fontSize: 16, color: C.muted, fontWeight: 500 }}>%</span>
        </span>
        <span style={{ fontSize: 13, fontWeight: 600, color: gapTone }}>{t(`v.gapBand.${band}`)}</span>
      </div>
    </div>
  )
}

function PhotoRow({ label, photos, stamp, lang }: { label: string; photos: Photo[]; stamp?: boolean; lang: string }) {
  if (photos.length === 0) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
      <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: C.muted }}>{label}</span>
      <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4, scrollSnapType: 'x mandatory' }} className="hscroll">
        {photos.map((p, i) => (
          <figure key={`${p.url}-${i}`} style={{ margin: 0, flex: 'none', width: 190, position: 'relative', scrollSnapAlign: 'start' }}>
            <img
              src={p.url}
              alt={p.alt}
              loading="lazy"
              decoding="async"
              width={190}
              height={128}
              style={{ width: 190, height: 128, objectFit: 'cover', borderRadius: 14, display: 'block', background: C.line }}
            />
            {stamp && p.at && (
              <figcaption style={{ position: 'absolute', left: 8, bottom: 8, padding: '3px 8px', borderRadius: 999, background: 'rgba(5,31,68,0.78)', color: '#fff', fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                {clock(p.at, lang)}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </div>
  )
}

export function AdVsToday({ adPhotos, visitorPhotos }: { adPhotos: Photo[]; visitorPhotos: Photo[] }) {
  const { t, i18n } = useTranslation()
  return (
    <section style={{ ...glass, padding: 'clamp(18px, 3vw, 24px)', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <ImageIcon size={20} strokeWidth={1.75} aria-hidden />
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('v.photo.title')}</h2>
        <DemoBadge />
      </div>
      <div style={{ display: 'grid', gap: 18, gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))' }}>
        <PhotoRow label={t('v.photo.ad')} photos={adPhotos} lang={i18n.language} />
        <PhotoRow label={t('v.photo.today')} photos={visitorPhotos} stamp lang={i18n.language} />
      </div>
      <span style={{ fontSize: 13, color: C.muted }}>{t('v.photo.note')}</span>
    </section>
  )
}

export function Amenities({ items }: { items: string[] }) {
  const { t } = useTranslation()
  if (items.length === 0) return null
  return (
    <section style={{ ...glass, padding: 'clamp(18px, 3vw, 24px)', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('v.amenities.title')}</h2>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {items.map((a) => (
          <span key={a} style={{ ...chipBase, background: C.mist, color: C.ink }}>
            {t(`v.amenity.${a}`, { defaultValue: a })}
          </span>
        ))}
      </div>
    </section>
  )
}

export function ReviewBadges({ verified, credibility, flag }: { verified?: boolean; credibility?: number; flag?: string | null }) {
  const { t } = useTranslation()
  const flagged = Boolean(flag)
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      {verified && (
        <span style={{ ...chipBase, height: 26, background: C.greenLight, padding: '0 10px', fontSize: 12 }}>
          <ShieldCheck size={14} strokeWidth={2} aria-hidden />
          {t('v.review.verified')}
        </span>
      )}
      {typeof credibility === 'number' && (
        <span style={{ ...chipBase, height: 26, background: C.white, border: `1px solid ${C.line}`, padding: '0 10px', fontSize: 12, fontWeight: 500, color: C.muted }}>
          <Terminal size={13} strokeWidth={2} aria-hidden />
          {t('v.review.credibility', { n: credibility })}
        </span>
      )}
      {flagged && (
        <span style={{ ...chipBase, height: 26, background: 'var(--a-crit-bg)', color: C.crit, padding: '0 10px', fontSize: 12 }}>
          <UserRound size={13} strokeWidth={2} aria-hidden />
          {t(`v.flag.${flag}`, { defaultValue: t('v.flag.suspicious') })}
        </span>
      )}
    </span>
  )
}

export function DemoNote({ summary }: { summary?: Summary | null }) {
  const { t } = useTranslation()
  return (
    <p style={{ margin: 0, fontSize: 13, color: C.muted }}>
      {t('v.demoNote')}
      {summary ? '' : ''}
    </p>
  )
}
