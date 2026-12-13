import { BadgeCheck, CalendarCheck, Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { C } from '@/features/admin/ui'
import { telHref } from '@/lib/hospitalSort'

export type Service = { name: string; price: string }
export type ProCard = { photoUrl: string; phone: string; bookingUrl: string; services: Service[] }
export type ProProfile = ProCard & { about: string; hours: string }

export function PartnerBadge() {
  const { t } = useTranslation()
  return (
    <span
      title={t('w.pro.badgeHint')}
      style={{ flex: 'none', height: 24, padding: '0 10px 0 7px', borderRadius: 999, background: C.honeyLight, color: C.ink, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}
    >
      <BadgeCheck size={14} strokeWidth={2} color={C.ink} aria-hidden />
      {t('w.pro.badge')}
    </span>
  )
}

export function ServiceChips({ services }: { services: Service[] }) {
  if (services.length === 0) return null
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {services.map((s) => (
        <li key={s.name} style={{ height: 30, padding: '0 12px', borderRadius: 999, background: C.white, border: `1px solid ${C.line}`, fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6, maxWidth: '100%' }}>
          <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span>
          {s.price && <span style={{ color: C.muted, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{s.price}</span>}
        </li>
      ))}
    </ul>
  )
}

const action = (primary: boolean) => ({
  flex: '1 1 0',
  minWidth: 0,
  height: 44,
  padding: '0 16px',
  borderRadius: 999,
  border: primary ? 'none' : `1px solid ${C.line}`,
  background: primary ? C.green : C.white,
  color: primary ? C.onGreen : C.ink,
  fontSize: 15,
  fontWeight: 600,
  textDecoration: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  whiteSpace: 'nowrap' as const,
})

export function ProActions({ phone, bookingUrl }: { phone: string; bookingUrl: string }) {
  const { t } = useTranslation()
  if (!phone && !bookingUrl) return null
  return (
    <div className="card-action" style={{ display: 'flex', gap: 8 }}>
      {phone && (
        <a href={telHref(phone)} style={action(!bookingUrl)}>
          <Phone size={17} strokeWidth={2} aria-hidden />
          {t('w.pro.call')}
        </a>
      )}
      {bookingUrl && (
        <a href={bookingUrl} target="_blank" rel="noopener noreferrer" style={action(true)}>
          <CalendarCheck size={17} strokeWidth={2} aria-hidden />
          {t('w.pro.book')}
        </a>
      )}
    </div>
  )
}

export function CoverPhoto({ src, height, fill = false }: { src: string; height: number; fill?: boolean }) {
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={(e) => {
        e.currentTarget.style.display = 'none'
      }}

      style={{ display: 'block', width: '100%', height: fill ? '100%' : height, objectFit: 'cover', background: C.mist, ...(fill ? { position: 'absolute', inset: 0 } : {}) }}
    />
  )
}
