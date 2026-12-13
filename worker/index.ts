import { askClaude, askGemini, askReview, cleanTurns } from './chat'
import { transcribe } from './voice'
import { handleAuth, type AuthEnv } from './auth'
import { swears } from './words'

type VenueRow = {
  slug: string
  name: string
  city: string
  district: string
  rating: number
  review_count: number
  photo: string
  pro: number
  trust: number
  reality_gap: number
  crowd: string
  pool: string
  parking: string
  kitchen: string
  lat: number
  lon: number
  price_uzs: number
  summary_json: string
}

type ReviewRow = { rating: number; category: string; summary: string; day: string; credibility: number }

type Summary = { praised: string[]; complaints: string[]; overall: string }

export interface Env extends AuthEnv {
  GEMINI_API_KEY?: string
  GEMINI_MODEL?: string
  ANTHROPIC_API_KEY?: string
  ANTHROPIC_MODEL?: string
  VOICELAB_API_KEY?: string
  ASSETS: Fetcher
}

const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' }

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers })

const venueSql = 'SELECT * FROM venues'
const bySlug = `${venueSql} WHERE slug = ?`

function card(row: VenueRow) {
  if (!row.pro) return null
  return { photoUrl: row.photo, phone: '', bookingUrl: '', services: [] as [] }
}

function listItem(row: VenueRow) {
  return {
    slug: row.slug,
    name: row.name,
    city: row.city,
    district: row.district,
    rating: row.rating,
    count: row.review_count,
    pro: Boolean(row.pro),
    photo: row.photo,
    trust: row.trust,
    realityGap: row.reality_gap,
    crowd: row.crowd,
    pool: row.pool,
    priceUzs: row.price_uzs,
    card: card(row),
  }
}

function venueBody(row: VenueRow) {
  return {
    slug: row.slug,
    name: row.name,
    city: row.city,
    district: row.district,
    rating: row.rating,
    count: row.review_count,
    photo: row.photo,
    pro: Boolean(row.pro),
    trust: row.trust,
    realityGap: row.reality_gap,
    crowd: row.crowd,
    pool: row.pool,
    parking: row.parking,
    kitchen: row.kitchen,
    priceUzs: row.price_uzs,
    lat: row.lat,
    lon: row.lon,
  }
}

async function reviewsOf(db: D1Database, slug: string) {
  const listed = await db.prepare('SELECT rating, category, summary, day, credibility FROM reviews WHERE venue_slug = ? ORDER BY day DESC LIMIT 20').bind(slug).all<ReviewRow>()
  const grouped = await db.prepare('SELECT category, COUNT(*) AS n FROM reviews WHERE venue_slug = ? GROUP BY category').bind(slug).all<{ category: string; n: number }>()
  const categories: Record<string, number> = {}
  for (const row of grouped.results) categories[row.category] = row.n
  return { reviews: listed.results, categories }
}

function summaryOf(row: VenueRow): Summary {
  const parsed = JSON.parse(row.summary_json) as Summary
  return { praised: parsed.praised ?? [], complaints: parsed.complaints ?? [], overall: parsed.overall ?? '' }
}

async function detail(db: D1Database, row: VenueRow) {
  const { reviews, categories } = await reviewsOf(db, row.slug)
  const profile = card(row)
  return {
    hospital: { slug: row.slug, name: row.name, city: row.city, district: row.district },
    rating: row.rating,
    count: row.review_count,
    categories,
    summary: summaryOf(row),
    reviews: reviews.map((r) => ({ rating: r.rating, category: r.category, summary: r.summary, day: r.day })),
    pro: Boolean(row.pro),
    photo: row.photo,
    trust: row.trust,
    realityGap: row.reality_gap,
    profile: profile && { ...profile, about: '', hours: '' },
    targets: [],
    venue: venueBody(row),
  }
}

async function readJson(request: Request, max = 8000): Promise<unknown> {
  const claimed = Number(request.headers.get('content-length') ?? 0)
  if (claimed > max) return null
  const text = await request.text()
  if (text.length > max) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}

function weatherLabel(code: number) {
  if (code === 0) return 'Clear'
  if (code <= 3) return 'Cloudy'
  if (code === 45 || code === 48) return 'Fog'
  if (code >= 51 && code <= 67) return 'Rain'
  if (code >= 71 && code <= 77) return 'Snow'
  if (code >= 80 && code <= 82) return 'Showers'
  if (code >= 95) return 'Storm'
  return 'Outside'
}

async function weather(row: VenueRow) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${row.lat}&longitude=${row.lon}&current=temperature_2m,weather_code&timezone=Asia%2FTashkent`
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const body = (await res.json()) as { current?: { temperature_2m?: number; weather_code?: number } }
    const temp = body.current?.temperature_2m
    const code = body.current?.weather_code
    if (typeof temp !== 'number' || typeof code !== 'number') return null
    return { tempC: temp, code, label: weatherLabel(code) }
  } catch {
    return null
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function metres(aLat: number, aLon: number, bLat: number, bLon: number) {
  const rad = Math.PI / 180
  const dLat = (bLat - aLat) * rad
  const dLon = (bLon - aLon) * rad
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLon / 2) ** 2
  return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(s)))
}

async function postVisit(db: D1Database, row: VenueRow, body: unknown) {
  const rec = asRecord(body)
  const demo = rec?.demo === true
  const lat = rec?.lat
  const lng = rec?.lng
  const close = typeof lat === 'number' && typeof lng === 'number' && metres(row.lat, row.lon, lat, lng) <= 2000
  if (!demo && !close) return json({ error: 'too_far' }, 400)
  const id = crypto.randomUUID()
  await db.prepare('INSERT INTO visits (id, venue_slug, demo, used, created_at) VALUES (?, ?, ?, 0, ?)').bind(id, row.slug, demo || !close ? 1 : 0, new Date().toISOString()).run()
  return json({ token: id, demo: demo || !close }, 201)
}

async function postReview(db: D1Database, row: VenueRow, body: unknown) {
  const rec = asRecord(body)
  const token = rec?.visitToken
  if (typeof token !== 'string' || token.length < 8 || token.length > 80) return json({ error: 'visit_required' }, 401)
  const visit = await db.prepare('SELECT id, demo, used FROM visits WHERE id = ? AND venue_slug = ?').bind(token, row.slug).first<{ id: string; demo: number; used: number }>()
  if (!visit || visit.used) return json({ error: 'visit_required' }, 403)
  const rating = rec?.rating
  const category = rec?.category
  const summary = rec?.summary
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) return json({ error: 'bad_rating' }, 400)
  if (typeof category !== 'string' || category.length < 1 || category.length > 32) return json({ error: 'bad_category' }, 400)
  if (typeof summary !== 'string' || summary.trim().length < 1 || summary.length > 500) return json({ error: 'bad_summary' }, 400)
  if (swears(summary)) return json({ error: 'language' }, 400)
  const photo = typeof rec.photo === 'string' && rec.photo.startsWith('data:image/') && rec.photo.length < 180000 ? rec.photo : ''
  const count = row.review_count + 1
  const nextRating = Math.round(((row.rating * row.review_count + rating) / count) * 10) / 10
  const trust = rating >= 4 ? Math.min(99, row.trust + 1) : rating <= 2 ? Math.max(1, row.trust - 2) : row.trust
  const gap = rating <= 2 ? Math.min(100, row.reality_gap + 4) : row.reality_gap
  const id = crypto.randomUUID()
  const day = new Date().toISOString().slice(0, 10)
  await db.batch([
    db.prepare('UPDATE visits SET used = 1 WHERE id = ? AND used = 0').bind(token),
    db.prepare('INSERT INTO reviews (id, venue_slug, rating, category, summary, day, credibility, photo, visit_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(id, row.slug, rating, category, summary.trim(), day, visit.demo ? 70 : 92, photo, token),
    db.prepare('UPDATE venues SET rating = ?, review_count = ?, trust = ?, reality_gap = ? WHERE slug = ?').bind(nextRating, count, trust, gap, row.slug),
  ])
  return json({ id, rating: nextRating, count, trust, realityGap: gap, verified: true, demo: Boolean(visit.demo) }, 201)
}

async function postBook(db: D1Database, row: VenueRow, body: unknown) {
  const rec = asRecord(body)
  const guestName = rec?.guestName
  const day = rec?.day
  const party = rec?.party
  if (typeof guestName !== 'string' || guestName.trim().length < 1 || guestName.length > 80) return json({ error: 'bad_name' }, 400)
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return json({ error: 'bad_day' }, 400)
  if (typeof party !== 'number' || !Number.isInteger(party) || party < 1 || party > 12) return json({ error: 'bad_party' }, 400)
  const id = crypto.randomUUID()
  const created = new Date().toISOString()
  await db.prepare('INSERT INTO bookings (id, venue_slug, guest_name, day, party, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, row.slug, guestName.trim(), day, party, 'held', created).run()
  return json({
    id,
    venue: row.slug,
    guestName: guestName.trim(),
    day,
    party,
    status: 'held',
    guarantee: 'Refund if the place is materially different from its photos. Demo booking, no charge.',
  }, 201)
}

async function assist(env: Env, body: unknown) {
  const db = env.DB
  const rec = asRecord(body)
  const message = rec?.message
  if (typeof message !== 'string' || message.trim().length < 1 || message.length > 500) return json({ error: 'bad_message' }, 400)
  const q = message.toLowerCase()
  const rows = (await db.prepare(`${venueSql} ORDER BY trust DESC`).all<VenueRow>()).results

  const turns = cleanTurns(rec?.messages)
  const history = turns.length ? turns : [{ role: 'user' as const, content: message }]
  const brief = rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    district: row.district,
    trust: row.trust,
    realityGap: row.reality_gap,
    pool: row.pool,
    crowd: row.crowd,
    priceUzs: row.price_uzs,
  }))
  const answer =
    (await askClaude(env.ANTHROPIC_API_KEY, env.ANTHROPIC_MODEL, history, brief)) ??
    (await askGemini(env.GEMINI_API_KEY, env.GEMINI_MODEL, history, brief))
  if (answer) {
    const picked = answer.slugs.flatMap((slug) => rows.filter((row) => row.slug === slug))
    return json({ reply: answer.reply, venues: picked.map(listItem), ai: true })
  }
  const area = ['charvak', 'chimgan', 'amirsoy', 'beldersay', 'bogustan'].find((name) => q.includes(name))
  const wantsPool = /pool|basseyn|бассейн/.test(q)
  const wantsQuiet = /quiet|not crowded|tinch|тих/.test(q)
  const matches = (row: VenueRow, inArea: boolean) => {
    const hay = `${row.slug} ${row.district} ${row.name}`.toLowerCase()
    if (inArea && area && !hay.includes(area)) return false
    if (wantsPool && row.pool !== 'open') return false
    if (wantsQuiet && row.crowd === 'high') return false
    return true
  }
  const hits = rows.filter((row) => matches(row, true))
  const fill = rows.filter((row) => !hits.includes(row) && matches(row, false))
  const top = (hits.length ? hits.concat(fill) : rows).slice(0, 3)
  const lines = top.map((row) => `${row.name}: Trust ${(row.trust / 10).toFixed(1)}/10, Reality Gap ${row.reality_gap}, pool ${row.pool}, crowd ${row.crowd}.`)
  return json({
    reply: `Checked Sayro venues. ${lines.join(' ')} This reads our database. It does not book until you tap.`,
    venues: top.map(listItem),
    ai: false,
  })
}

async function reviewChat(env: Env, body: unknown) {
  const rec = asRecord(body)
  const venue = rec?.venue
  const message = rec?.message
  if (typeof venue !== 'string' || venue.length < 1 || venue.length > 80) return json({ error: 'bad_message' }, 400)
  if (typeof message !== 'string' || message.trim().length < 1 || message.length > 500) return json({ error: 'bad_message' }, 400)
  if (swears(message)) return json({ error: 'language' }, 400)
  const rating = typeof rec?.rating === 'number' && rec.rating >= 1 && rec.rating <= 5 ? rec.rating : 0
  const text = typeof rec?.text === 'string' ? rec.text.slice(0, 500) : ''
  const photo = rec?.photo === true
  const turns = cleanTurns(rec?.messages)
  const history = turns.length ? turns : [{ role: 'user' as const, content: message }]
  const answer = await askReview(env.ANTHROPIC_API_KEY, env.ANTHROPIC_MODEL, venue, history, { rating, text, photo })
  if (answer) return json(answer)
  const ask = rating < 1 ? 'stars' : !text.trim() ? 'text' : !photo && !/skip/i.test(message) ? 'photo' : 'confirm'
  const publish = /finish|done|yes|tayyor|готово|ha\b/i.test(message) && rating >= 1 && text.trim().length > 0
  return json({ say: '', ask: publish ? null : ask, publish, fallback: true })
}

async function handle(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const path = url.pathname
  if (!path.startsWith('/api/')) return env.ASSETS.fetch(request)
  const auth = await handleAuth(request, env, path)
  if (auth) return auth
  if (request.method === 'GET' && path === '/api/health') {
    const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM venues').first<{ n: number }>()
    return json({ ok: true, venues: row?.n ?? 0, db: 'sayro-venues' })
  }
  if (request.method === 'GET' && (path === '/api/venues' || path === '/api/places' || path === '/api/public/hospitals')) {
    const rows = await env.DB.prepare(`${venueSql} ORDER BY review_count DESC`).all<VenueRow>()
    return json(rows.results.map(listItem))
  }
  if (request.method === 'POST' && path === '/api/assistant') return assist(env, await readJson(request, 20000))
  if (request.method === 'POST' && path === '/api/review-chat') return reviewChat(env, await readJson(request, 20000))
  if (request.method === 'POST' && path === '/api/stt') return transcribe(env.VOICELAB_API_KEY, request)

  const booking = /^\/api\/bookings\/([^/]+)$/.exec(path)
  if (request.method === 'GET' && booking) {
    const row = await env.DB.prepare('SELECT id, venue_slug, guest_name, day, party, status, created_at FROM bookings WHERE id = ?').bind(decodeURIComponent(booking[1])).first()
    return row ? json(row) : json({ error: 'not_found' }, 404)
  }

  const venuePath = /^\/api\/venues\/([^/]+)(\/status|\/reviews|\/book|\/visit)?$/.exec(path)
  const publicPath = /^\/api\/public\/hospital\/([^/]+)$/.exec(path)
  const slug = decodeURIComponent(venuePath?.[1] ?? publicPath?.[1] ?? '')
  if (!slug) return json({ error: 'not_implemented' }, 404)
  const row = await env.DB.prepare(bySlug).bind(slug).first<VenueRow>()
  if (!row) return json({ error: 'not_found' }, 404)

  if (publicPath && request.method === 'GET') return json(await detail(env.DB, row))
  const tail = venuePath?.[2] ?? ''
  if (request.method === 'GET' && tail === '') return json({ ...venueBody(row), ...(await detail(env.DB, row)) })
  if (request.method === 'GET' && tail === '/reviews') {
    const { reviews } = await reviewsOf(env.DB, slug)
    return json(reviews)
  }
  if (request.method === 'GET' && tail === '/status') {
    return json({
      slug: row.slug,
      crowd: row.crowd,
      pool: row.pool,
      parking: row.parking,
      kitchen: row.kitchen,
      trust: row.trust,
      realityGap: row.reality_gap,
      weather: await weather(row),
    })
  }
  if (request.method === 'POST' && tail === '/reviews') return postReview(env.DB, row, await readJson(request, 200000))
  if (request.method === 'POST' && tail === '/book') return postBook(env.DB, row, await readJson(request))
  if (request.method === 'POST' && tail === '/visit') return postVisit(env.DB, row, await readJson(request))
  return json({ error: 'not_implemented' }, 404)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname
    try {
      const response = await handle(request, env)
      console.log(JSON.stringify({ message: 'request', method: request.method, path, status: response.status }))
      return response
    } catch (error) {
      console.error(JSON.stringify({ message: 'request failed', method: request.method, path, error: error instanceof Error ? error.message : String(error) }))
      return json({ error: 'server' }, 500)
    }
  },
}
