import { useEffect, useState } from 'react'
import { ChevronLeft, Clock, MapPin, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { localizeName } from '@/lib/localize'
import { CoverPhoto, PartnerBadge, ProActions, type ProProfile } from '@/components/ProBits'
import { SkeletonText } from '@/components/SkeletonText'
import { C, Empty, glass } from '@/features/admin/ui'
import { demoPlace } from '@/features/sayro/demo'
import { BookBox, VisitBox } from '@/features/sayro/flow'
import { AdVsToday, Amenities, CrowdPill, DemoBadge, PriceLine, ReviewBadges, StatusChips, TrustGap } from '@/features/sayro/live'
import { WeatherChip } from '@/features/sayro/WeatherChip'
import type { Crowd, Photo, StatusChipData } from '../../shared/places'
import { Stars } from './Hospitals'
import { ReviewFromHome, type ReviewTarget } from './ReviewFromHome'

type Part = { praised: string[]; complaints: string[]; overall: string; highlights?: string[] }
type ReviewRow = {
  rating: number
  category: string
  summary: string
  day: string
  author?: string
  verified?: boolean
  credibility?: number
  flag?: 'suspicious' | 'burst' | 'copied' | null
}
type Data = {
  hospital: { slug: string; name: string; city: string; district: string | null }
  rating: number | null
  count: number
  categories: Record<string, number>
  summary: Part | null
  reviews: ReviewRow[]

  pro?: boolean
  profile?: ProProfile | null
  targets?: ReviewTarget[]
  photo?: string
  trust?: number
  realityGap?: number

  /** Seeded demo live layer (see shared/places.ts). */
  area?: string
  lat?: number
  lng?: number
  priceFrom?: number
  priceTo?: number
  amenities?: string[]
  adPhotos?: Photo[]
  visitorPhotos?: Photo[]
  status?: StatusChipData[]
  crowd?: Crowd
  demo?: boolean
}

function ProInfo({ p }: { p: ProProfile }) {
  const { t } = useTranslation()
  const hasText = p.about || p.hours || p.services.length > 0
  if (!hasText && !p.photoUrl && !p.phone && !p.bookingUrl) return null
  return (
    <section style={{ ...glass, overflow: 'hidden', display: 'flex', flexWrap: 'wrap', marginTop: -40 }}>
      {p.photoUrl && (
        <div style={{ flex: '1 1 320px', minWidth: 0, minHeight: 240, position: 'relative' }}>
          <CoverPhoto src={p.photoUrl} height={240} fill />
        </div>
      )}
      <div style={{ flex: '2 1 420px', minWidth: 0, padding: 'clamp(20px, 4vw, 32px)', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>{t('w.pro.about')}</h2>
        {p.about && <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5, whiteSpace: 'pre-line' }}>{p.about}</p>}
        {p.hours && (
          <span style={{ fontSize: 15, color: C.muted, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Clock size={16} strokeWidth={1.75} aria-hidden />
            {p.hours}
          </span>
        )}
        {p.services.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{t('w.pro.services')}</h3>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
              {p.services.map((s) => (
                <li key={s.name} style={{ display: 'flex', alignItems: 'baseline', gap: 12, padding: '10px 0', borderBottom: `1px solid ${C.line}`, fontSize: 16 }}>
                  <span style={{ flex: 1, minWidth: 0 }}>{s.name}</span>
                  {s.price && <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{s.price}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div style={{ maxWidth: 420 }}>
          <ProActions phone={p.phone} bookingUrl={p.bookingUrl} />
        </div>
      </div>
    </section>
  )
}

function Bullets({ title, items, icon: Icon, color }: { title: string; items: string[]; icon: typeof ThumbsUp; color: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{title}</h3>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((s) => (
          <li key={s} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 17 }}>
            <Icon size={20} strokeWidth={1.75} color={color} aria-hidden style={{ flex: 'none', marginTop: 3 }} />
            <span>{s}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

type DemoDetail = NonNullable<ReturnType<typeof demoPlace>>

const liveFields = (d: DemoDetail) => ({
  area: d.area,
  lat: d.lat,
  lng: d.lng,
  priceFrom: d.priceFrom,
  priceTo: d.priceTo,
  amenities: d.amenities,
  adPhotos: d.adPhotos,
  visitorPhotos: d.visitorPhotos,
  status: d.status,
  crowd: d.crowd,
  demo: d.demo,
})

function BulletsSkeleton() {
  return (
    <div aria-hidden="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 24 }}>
      {[0, 1].map((col) => (
        <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="skeleton sk-block" style={{ height: 20, width: 90 }} />
          {[100, 84, 92].map((w) => (
            <span key={w} className="skeleton sk-block" style={{ height: 16, width: `${w}%` }} />
          ))}
        </div>
      ))}
    </div>
  )
}

export default function Hospital() {
  const { t, i18n } = useTranslation()
  const { slug = '' } = useParams()
  const [data, setData] = useState<Data | null>(null)
  const [missing, setMissing] = useState(false)
  const [shown, setShown] = useState(5)
  const lang = i18n.language

  useEffect(() => {
    let active = true
    fetch(`/api/public/hospital/${encodeURIComponent(slug)}?lang=${lang}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: Data) => {
        if (!active) return
        // The demo layer (price, photos, status, crowd) is seeded locally; the API row wins on its own fields.
        const demo = demoPlace(slug)
        setData(demo ? { ...d, ...liveFields(demo) } : d)
      })
      .catch(() => {
        const demo = demoPlace(slug)
        if (active && demo) setData(demo as Data)
        else if (active) setMissing(true)
      })
    return () => {
      active = false
    }
  }, [slug, lang])

  const back = (
    <Link to="/places" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 15, fontWeight: 600, color: C.ink, textDecoration: 'none', alignSelf: 'flex-start' }}>
      <ChevronLeft size={18} strokeWidth={2} aria-hidden />
      {t('w.page.back')}
    </Link>
  )

  if (!data && !missing)
    return (
      <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {back}
        <div className="skeleton" style={{ height: 36, width: '46%', borderRadius: 10, background: '#F4F6FA' }} />
        <div className="skeleton" style={{ height: 220, borderRadius: 20, background: '#F4F6FA' }} />
        <div className="skeleton" style={{ height: 120, borderRadius: 20, background: '#F4F6FA' }} />
      </section>
    )

  if (missing)
    return (
      <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {back}
        <Empty title={t('w.page.notFound')} />
      </section>
    )

  const h = data?.hospital
  const summary = data?.summary ?? null
  const cats = Object.entries(data?.categories ?? {}).sort((a, b) => b[1] - a[1])
  const max = cats[0]?.[1] ?? 1
  const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang === 'ru' ? 'ru-RU' : 'uz-UZ', { day: 'numeric', month: 'long' })

  return (
    <>
      <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {back}
        {data && h ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 48px', alignItems: 'flex-end' }}>
            <div style={{ flex: '1 1 480px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <h1 style={{ margin: 0, fontSize: 'clamp(32px, 5vw, 40px)', fontWeight: 600, lineHeight: 1.15 }}>{localizeName(h.name)}</h1>
                {data.pro && <PartnerBadge />}
              </div>
              <span style={{ fontSize: 17, color: C.muted, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={18} strokeWidth={1.75} aria-hidden />
                {[localizeName(h.city), localizeName(h.district)].filter(Boolean).join(', ')}
              </span>
              {typeof data.trust === 'number' && typeof data.realityGap === 'number' && (
                <span style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                  {t('v.trust')} {(data.trust / 10).toFixed(1)}/10 · {t('v.gap')} {data.realityGap}%
                </span>
              )}
            </div>
            <div style={{ flex: '0 1 auto', display: 'flex', alignItems: 'flex-end', gap: 16 }}>
              {data.rating !== null ? (
                <span style={{ fontSize: 'clamp(64px, 10vw, 96px)', fontWeight: 300, lineHeight: 0.9, fontVariantNumeric: 'tabular-nums' }}>{data.rating.toFixed(1)}</span>
              ) : null}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingBottom: 6 }}>
                {data.rating !== null ? <Stars value={data.rating} size={20} /> : <span style={{ fontSize: 17, fontWeight: 600 }}>{t('w.list.few')}</span>}
                <span style={{ fontSize: 15, color: C.muted, fontVariantNumeric: 'tabular-nums' }}>{t('w.list.count', { n: data.count })}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="skeleton" style={{ ...glass, height: 150 }} />
        )}
      </section>

      {data?.demo && (
        <section
          style={{
            ...glass,
            padding: 'clamp(18px, 3vw, 24px)',
            marginTop: -40,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <DemoBadge />
            {typeof data.priceFrom === 'number' && typeof data.priceTo === 'number' && (
              <PriceLine from={data.priceFrom} to={data.priceTo} />
            )}
            <WeatherChip lat={data.lat} lng={data.lng} />
          </div>
          {typeof data.trust === 'number' && typeof data.realityGap === 'number' && (
            <TrustGap trust={data.trust} gap={data.realityGap} />
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {data.crowd && <CrowdPill crowd={data.crowd} />}
            {data.status && <StatusChips chips={data.status} />}
          </div>
          {(data.hospital.slug === 'charvak-lakeview' || data.hospital.slug === 'shoreline-house') && (
            <Link to="/compare" style={{ fontWeight: 700, color: C.ink }}>{t('w.flow.compare')}</Link>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 16 }}>
            <BookBox slug={data.hospital.slug} />
            <VisitBox slug={data.hospital.slug} />
          </div>
        </section>
      )}

      {data?.photo && (
        <section style={{ ...glass, overflow: 'hidden', marginTop: -40 }}>
          <CoverPhoto src={data.photo} height={240} />
        </section>
      )}

      {data?.adPhotos && data.visitorPhotos && (
        <section style={{ marginTop: -40 }}>
          <AdVsToday adPhotos={data.adPhotos} visitorPhotos={data.visitorPhotos} />
        </section>
      )}

      {data?.amenities && (
        <section style={{ marginTop: -40 }}>
          <Amenities items={data.amenities} />
        </section>
      )}

      {data?.pro && data.profile && <ProInfo p={data.profile.photoUrl === data.photo ? { ...data.profile, photoUrl: '' } : data.profile} />}

      {data?.targets && <ReviewFromHome targets={data.targets} />}

      <section style={{ ...glass, padding: 'clamp(20px, 4vw, 32px)', display: 'flex', flexDirection: 'column', gap: 20, marginTop: -40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Sparkles size={22} strokeWidth={1.75} color={C.ink} aria-hidden />
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>{t('w.page.aiTitle')}</h2>
          {data && <span style={{ fontSize: 14, color: C.muted }}>{t('w.list.count', { n: data.count })}</span>}
        </div>

        {(!data || summary?.overall) && (
          <SkeletonText loading={!data} text={summary?.overall ?? ''} highlights={summary?.highlights} label={t('w.page.aiLoading')} />
        )}
        {!data && <BulletsSkeleton />}
        {data && summary && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 24 }}>
              {summary.praised.length > 0 && <Bullets title={t('w.page.praised')} items={summary.praised} icon={ThumbsUp} color={C.ink} />}
              {summary.complaints.length > 0 && <Bullets title={t('w.page.complaints')} items={summary.complaints} icon={ThumbsDown} color="#E07B39" />}
            </div>
            <span style={{ fontSize: 13, color: C.muted }}>{t('w.page.aiNote')}</span>
          </>
        )}
        {data && !summary && <span style={{ fontSize: 17, color: C.muted }}>{t('w.page.noSummary')}</span>}
      </section>

      {data && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start', marginTop: -40 }}>
          {cats.length > 0 && (
            <section style={{ ...glass, flex: '1 1 360px', minWidth: 0, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('w.page.topics')}</h2>
              {cats.map(([k, n]) => (
                <div key={k} style={{ display: 'grid', gridTemplateColumns: 'minmax(110px, 160px) 1fr 40px', gap: 12, alignItems: 'center', fontSize: 15 }}>
                  <span style={{ fontWeight: 600 }}>{t(`v.category.${k}`, { defaultValue: t(`a.category.${k}`, { defaultValue: k }) })}</span>
                  <span style={{ height: 8, borderRadius: 999, background: C.line, overflow: 'hidden' }}>
                    <span style={{ display: 'block', width: `${Math.max(6, (n / max) * 100)}%`, height: '100%', background: C.green }} />
                  </span>
                  <span style={{ textAlign: 'right', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{n}</span>
                </div>
              ))}
            </section>
          )}
          <section style={{ flex: '2 1 520px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{t('w.page.recent')}</h2>
            {data.reviews.length === 0 && <span style={{ color: C.muted }}>{t('w.list.few')}</span>}
            {data.reviews.slice(0, shown).map((r, i) => (
              <article key={i} style={{ ...glass, padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <Stars value={r.rating} size={16} />
                  <span style={{ height: 28, padding: '0 12px', borderRadius: 999, background: C.honeyLight, fontSize: 13, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>
                    {t(`v.category.${r.category}`, { defaultValue: t(`a.category.${r.category}`, { defaultValue: r.category }) })}
                  </span>
                  {r.author && <span style={{ fontSize: 13, fontWeight: 600 }}>{r.author}</span>}
                  <span style={{ marginLeft: 'auto', fontSize: 13, color: C.muted }}>{fmt.format(new Date(r.day))}</span>
                </div>
                <span style={{ fontSize: 16 }}>{r.summary}</span>
                {(r.verified || typeof r.credibility === 'number' || r.flag) && (
                  <ReviewBadges verified={r.verified} credibility={r.credibility} flag={r.flag} />
                )}
              </article>
            ))}
            {data.reviews.length > shown && (
              <button type="button" onClick={() => setShown((n) => n + 5)} style={{ alignSelf: 'center', height: 48, padding: '0 28px', borderRadius: 999, border: `1px solid ${C.line}`, background: C.white, color: C.ink, fontFamily: 'inherit', fontSize: 16, fontWeight: 600, cursor: 'pointer' }}>
                {t('w.page.showMore')}
              </button>
            )}
          </section>
        </div>
      )}
    </>
  )
}
