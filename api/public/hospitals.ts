import { getDb } from '../../server/db.js'
import { handle, json } from '../../server/http.js'
import { cardOf } from '../../server/pro.js'
import { loadProProfiles } from '../../server/pro-db.js'
import { aggregatePublic } from '../../server/public.js'

const CACHE = 'public, max-age=60, s-maxage=300'

export const GET = handle(async () => {
  const db = getDb()
  const { data: hospitals, error } = await db.from('public_hospitals').select('id, slug, name, city, district')
  if (error) throw new Error('public hospitals failed')
  const { data: reviews } = await db.from('public_feedback').select('hospital_id, rating, category')

  const byHospital = new Map<string, Array<{ rating: number; category: string }>>()
  for (const r of reviews ?? []) {
    const list = byHospital.get(r.hospital_id) ?? []
    list.push({ rating: r.rating, category: String(r.category) })
    byHospital.set(r.hospital_id, list)
  }

  const pro = await loadProProfiles(db, (hospitals ?? []).map((h) => h.id as string))

  const items = (hospitals ?? [])
    .map((h) => {
      const { rating, count } = aggregatePublic(byHospital.get(h.id) ?? [])
      const profile = pro.get(h.id)
      return { slug: h.slug, name: h.name, city: h.city, district: h.district, rating, count, pro: Boolean(profile), card: profile ? cardOf(profile) : null }
    })
    .sort((a, b) => b.count - a.count)
  return json(items, 200, { 'cache-control': CACHE })
})
