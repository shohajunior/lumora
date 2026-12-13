import { getDb } from '../../../server/db.js'
import { handle, HttpError, json } from '../../../server/http.js'
import { loadProProfiles } from '../../../server/pro-db.js'
import { aggregatePublic } from '../../../server/public.js'
import { reviewTargets } from '../../../server/qr.js'

const CACHE = 'public, max-age=60, s-maxage=300'
type Lang = 'uz' | 'ru' | 'en'
const isLang = (v: string | null): v is Lang => v === 'uz' || v === 'ru' || v === 'en'

export const GET = handle(async (req) => {
  const url = new URL(req.url)
  const slug = decodeURIComponent(url.pathname.split('/').pop() ?? '')
  const lang: Lang = isLang(url.searchParams.get('lang')) ? (url.searchParams.get('lang') as Lang) : 'uz'

  const db = getDb()
  const { data: hospital } = await db
    .from('public_hospitals')
    .select('id, slug, name, city, district')
    .eq('slug', slug)
    .maybeSingle()
  if (!hospital) throw new HttpError(404, 'hospital_not_found')

  const { data: rows } = await db
    .from('public_feedback')
    .select('rating, category, summary, day')
    .eq('hospital_id', hospital.id)
    .order('day', { ascending: false })
    .limit(1000)
  const all = (rows ?? []).map((r) => ({ rating: r.rating as number, category: String(r.category) }))
  const { rating, count, categories } = aggregatePublic(all)

  const { data: stored } = await db.from('hospital_summaries').select('summary').eq('hospital_id', hospital.id).maybeSingle()
  const summary = (stored?.summary as Record<Lang, unknown> | undefined)?.[lang] ?? null

  const reviews = (rows ?? []).slice(0, 20).map((r) => ({
    rating: r.rating,
    category: r.category,
    summary: (r.summary as Record<Lang, string> | null)?.[lang] ?? '',
    day: r.day,
  }))

  const profile = (await loadProProfiles(db, [hospital.id as string])).get(hospital.id as string) ?? null
  const targets = await reviewTargets(hospital.id as string)

  return json(
    { hospital: { slug: hospital.slug, name: hospital.name, city: hospital.city, district: hospital.district }, rating, count, categories, summary, reviews, pro: Boolean(profile), profile, targets },
    200,
    { 'cache-control': CACHE },
  )
})
