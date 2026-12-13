import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { demoPlace } from '@/features/sayro/demo'
import { C, glass } from '@/features/admin/ui'

const LEFT = 'charvak-lakeview'
const RIGHT = 'shoreline-house'

function Column({ slug, trust, gap }: { slug: string; trust?: number; gap?: number }) {
  const { t } = useTranslation()
  const place = demoPlace(slug)
  if (!place) return null
  const score = trust ?? place.trust
  const reality = gap ?? place.realityGap
  const hot = reality >= 40
  return (
    <article style={{ ...glass, flex: '1 1 280px', minWidth: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <img src={place.photo} alt="" style={{ width: '100%', height: 180, objectFit: 'cover' }} />
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 650 }}>
          <Link to={`/h/${slug}`} style={{ color: C.ink, textDecoration: 'none' }}>{place.hospital.name}</Link>
        </h2>
        <span style={{ fontSize: 32, fontWeight: 650, fontVariantNumeric: 'tabular-nums' }}>{(score / 10).toFixed(1)}/10</span>
        <span style={{ fontSize: 20, fontWeight: 700, color: hot ? '#B42318' : '#1B7A3A' }}>{t('w.gap')} {reality}%</span>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <figure style={{ margin: 0 }}>
            <img src={place.adPhotos[0]?.url} alt={place.adPhotos[0]?.alt ?? ''} style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 10 }} />
            <figcaption style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>{t('w.flow.ad')}</figcaption>
          </figure>
          <figure style={{ margin: 0 }}>
            <img src={place.visitorPhotos[0]?.url} alt={place.visitorPhotos[0]?.alt ?? ''} style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 10 }} />
            <figcaption style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>{t('w.flow.today')}</figcaption>
          </figure>
        </div>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45 }}>{place.summary.overall}</p>
      </div>
    </article>
  )
}

export default function Compare() {
  const { t } = useTranslation()
  const [live, setLive] = useState<Record<string, { trust: number; realityGap: number }>>({})

  useEffect(() => {
    let dead = false
    void Promise.all([LEFT, RIGHT].map(async (slug) => {
      const res = await fetch(`/api/venues/${slug}`)
      if (!res.ok) return null
      const body = (await res.json()) as { trust?: number; realityGap?: number }
      if (typeof body.trust !== 'number' || typeof body.realityGap !== 'number') return null
      return [slug, { trust: body.trust, realityGap: body.realityGap }] as const
    })).then((rows) => {
      if (dead) return
      const next: Record<string, { trust: number; realityGap: number }> = {}
      for (const row of rows) if (row) next[row[0]] = row[1]
      setLive(next)
    })
    return () => {
      dead = true
    }
  }, [])

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 'clamp(32px, 5vw, 44px)', fontWeight: 650, letterSpacing: '-0.03em' }}>{t('w.flow.compareTitle')}</h1>
        <p style={{ margin: '8px 0 0', color: C.muted }}>{t('w.flow.compareLead')}</p>
      </div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'stretch' }}>
        <Column slug={LEFT} trust={live[LEFT]?.trust} gap={live[LEFT]?.realityGap} />
        <Column slug={RIGHT} trust={live[RIGHT]?.trust} gap={live[RIGHT]?.realityGap} />
      </div>
    </section>
  )
}
