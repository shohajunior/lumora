import { useEffect, useMemo, useState } from 'react'
import { ArrowUpDown, ChevronRight, MapPin, Search, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { localizeName } from '@/lib/localize'
import { CoverPhoto, PartnerBadge, ProActions, ServiceChips, type ProCard } from '@/components/ProBits'
import { Select } from '@/components/Select'
import { C, Empty, glass } from '@/features/admin/ui'
import { demoPlaces } from '@/features/sayro/demo'
import { CrowdPill, PriceLine } from '@/features/sayro/live'
import { AREAS, type Crowd } from '../../shared/places'
import { SORT_KEYS, sortHospitals, type SortKey } from '@/lib/hospitalSort'

export type HospitalItem = {
  slug: string
  name: string
  city: string
  district: string | null
  rating: number | null
  count: number

  pro?: boolean
  card?: ProCard | null
  photo?: string
  trust?: number
  realityGap?: number

  area?: string
  priceFrom?: number
  priceTo?: number
  crowd?: Crowd
}

const chipStyle = (active: boolean) => ({
  flex: 'none',
  height: 40,
  padding: '0 16px',
  borderRadius: 999,
  background: active ? C.green : C.white,
  color: active ? C.onGreen : C.ink,
  border: active ? 'none' : `1px solid ${C.line}`,
  fontFamily: 'inherit',
  fontSize: 15,
  fontWeight: 600,
  display: 'inline-flex',
  alignItems: 'center',
  cursor: 'pointer',
})

export function Stars({ value, size = 18 }: { value: number; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', gap: 2 }} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} strokeWidth={1.75} color={C.honey} fill={i <= Math.round(value) ? C.honey : 'transparent'} />
      ))}
    </span>
  )
}

export default function Hospitals() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const [items, setItems] = useState<HospitalItem[] | null>(null)
  const [error] = useState(false)
  const [area, setArea] = useState('')
  const [sort, setSort] = useState<SortKey>('recommended')
  const q = params.get('q') ?? ''

  useEffect(() => {
    fetch('/api/places')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: HospitalItem[]) => setItems(d.length ? d : demoPlaces))
      .catch(() => setItems(demoPlaces))
  }, [])

  const areas = useMemo(() => {
    const present = new Set((items ?? []).map((h) => h.area).filter(Boolean))
    return AREAS.filter((a) => present.has(a))
  }, [items])

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const found = (items ?? [])
      .filter((h) => !area || h.area === area)
      .filter((h) => !needle || [h.name, localizeName(h.name), h.city, localizeName(h.city), h.district, localizeName(h.district), h.area].join(' ').toLowerCase().includes(needle))
    return sortHospitals(found, sort)
  }, [items, q, area, sort])

  return (
    <>
      <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h1 style={{ margin: 0, fontSize: 40, fontWeight: 300, lineHeight: 1.15 }}>{t('w.list.title')}</h1>
          <span style={{ fontSize: 15, color: C.muted, maxWidth: 720 }}>{t('w.list.lead')}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label style={{ flex: '1 1 280px', height: 52, borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', boxSizing: 'border-box' }}>
            <Search size={20} strokeWidth={1.75} color={C.muted} aria-hidden />
            <input
              type="search"
              aria-label={t('w.find.placeholder')}
              placeholder={t('w.find.placeholder')}
              value={q}
              onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
              style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'inherit', fontSize: 17, color: C.ink }}
            />
          </label>
          <div style={{ alignSelf: 'center' }}>
            <Select
              value={sort}
              label={t('w.list.sortBy')}
              align="right"
              menuMinWidth={230}
              onChange={(v) => setSort(v as SortKey)}
              options={SORT_KEYS.map((k) => ({ value: k, label: t(`w.list.sort.${k}`) }))}
              style={{ ...chipStyle(false), gap: 8, padding: '0 12px 0 16px' }}
            >
              {({ selected }) => (
                <>
                  {selected?.label}
                  <ArrowUpDown size={16} strokeWidth={2} aria-hidden />
                </>
              )}
            </Select>
          </div>
        </div>
        {areas.length > 1 && (
          <div className="hscroll" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
            <button type="button" style={chipStyle(!area)} onClick={() => setArea('')}>
              {t('a.feed.all')}
            </button>
            {areas.map((a) => (
              <button key={a} type="button" style={chipStyle(area === a)} onClick={() => setArea(a)}>
                {a}
              </button>
            ))}
          </div>
        )}
      </section>

      <section aria-label={t('w.list.title')} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(360px, 100%), 1fr))', gap: 16, marginTop: -48 }}>
        {error && <Empty title={t('w.list.error')} />}
        {!items && !error && [0, 1, 2].map((i) => (
          <article key={i} style={{ ...glass, overflow: 'hidden' }}>
            <div className="skeleton" style={{ height: 150, background: '#F4F6FA' }} />
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="skeleton" style={{ height: 18, width: '62%', borderRadius: 8, background: '#EEF1F6' }} />
              <div className="skeleton" style={{ height: 14, width: '38%', borderRadius: 8, background: '#EEF1F6' }} />
              <div className="skeleton" style={{ height: 36, width: 72, borderRadius: 8, background: '#EEF1F6' }} />
            </div>
          </article>
        ))}
        {items && list.length === 0 && <Empty title={t('w.list.empty')} />}
        {list.map((h) => (
          <HospitalCard key={h.slug} h={h} />
        ))}
      </section>
    </>
  )
}

export function HospitalCard({ h, preview = false }: { h: HospitalItem; preview?: boolean }) {
  const { t } = useTranslation()
  const card = h.pro ? h.card : null
  const cover = card?.photoUrl || h.photo
  return (
    <article className={preview ? undefined : 'admin-row'} style={{ ...glass, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', color: C.ink }}>
      {cover && <CoverPhoto src={cover} height={150} />}
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {preview ? (
                <span style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.3 }}>{localizeName(h.name)}</span>
              ) : (
                <Link to={`/h/${h.slug}`} className="stretched-link" style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.3, color: C.ink, textDecoration: 'none' }}>
                  {localizeName(h.name)}
                </Link>
              )}
              {h.pro && <PartnerBadge />}
            </div>
            <span style={{ fontSize: 14, color: C.muted, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={14} strokeWidth={1.75} aria-hidden />
              {[localizeName(h.city), localizeName(h.district)].filter(Boolean).join(', ')}
            </span>
            {typeof h.trust === 'number' && typeof h.realityGap === 'number' && (
              <span style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                {t('w.trust')} {(h.trust / 10).toFixed(1)}/10 · {t('w.gap')} {h.realityGap}%
              </span>
            )}
          </div>
          {!preview && <ChevronRight size={20} strokeWidth={1.75} color={C.muted} aria-hidden style={{ flex: 'none' }} />}
        </div>
        {preview ? (
          <span style={{ fontSize: 14, color: C.muted }}>{t('a.card.ratingNote')}</span>
        ) : (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          {h.rating !== null ? (
            <>
              <span style={{ fontSize: 40, fontWeight: 300, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{h.rating.toFixed(1)}</span>
              <Stars value={h.rating} />
            </>
          ) : (
            <span style={{ fontSize: 17, fontWeight: 600, color: C.muted }}>{t('w.list.few')}</span>
          )}
          <span style={{ fontSize: 14, color: C.muted, fontVariantNumeric: 'tabular-nums', marginLeft: 'auto' }}>{t('w.list.count', { n: h.count })}</span>
        </div>
        )}
        {typeof h.priceFrom === 'number' && typeof h.priceTo === 'number' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <PriceLine from={h.priceFrom} to={h.priceTo} />
            {h.crowd && <CrowdPill crowd={h.crowd} />}
          </div>
        )}
        {card && <ServiceChips services={card.services} />}
        {card && (
          <div style={{ marginTop: 'auto' }}>
            <ProActions phone={card.phone} bookingUrl={card.bookingUrl} />
          </div>
        )}
      </div>
    </article>
  )
}
