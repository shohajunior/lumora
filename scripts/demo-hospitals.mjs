import { NEGATIVE, NEUTRAL, POSITIVE, analysisOf } from './demo-templates.mjs'

export const DEMO_HOSPITALS = [
  { n: 2, slug: 'salomatlik-klinikasi', name: 'Salomatlik klinikasi', city: 'Toshkent', district: 'Mirobod tumani', reviews: 64, mix: [0.06, 0.1, 0.84] },
  { n: 3, slug: 'zarafshon-tibbiyot-markazi', name: 'Zarafshon tibbiyot markazi', city: 'Samarqand', district: 'Samarqand shahri', reviews: 118, mix: [0.38, 0.22, 0.4] },
  { n: 4, slug: 'ark-med', name: 'Ark Med', city: 'Buxoro', district: 'Buxoro shahri', reviews: 41, mix: [0.14, 0.18, 0.68] },
  { n: 5, slug: 'vodiy-shifo-markazi', name: 'Vodiy shifo markazi', city: 'Fargʻona', district: 'Fargʻona shahri', reviews: 87, mix: [0.3, 0.17, 0.53] },
]

const DAY = 24 * 3600_000

const id = (kind, n) => `00000000-0000-4000-8000-00000000${kind}${String(n).padStart(2, '0')}`

export function makeRng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const POOL = {
  negative: NEGATIVE.filter((e) => e.cat !== 'informal_payment' && e.urg !== 'critical' && e.cred >= 60),
  neutral: NEUTRAL.filter((e) => e.cred >= 60),
  positive: POSITIVE.filter((e) => e.cred >= 60),
}

export function buildHospital(h, rand, uuid, now) {
  const hospitalId = id('d1', h.n)
  const departmentId = id('d2', h.n)
  const placeId = id('d3', h.n)
  const qrId = id('d4', h.n)
  const pickFrom = (list) => list[Math.floor(rand() * list.length)]

  const feedback = []
  for (let i = 0; i < h.reviews; i++) {
    const roll = rand()
    const [negative, neutral] = h.mix
    const e = pickFrom(roll < negative ? POOL.negative : roll < negative + neutral ? POOL.neutral : POOL.positive)

    let created = new Date(now - Math.floor(rand() * 30) * DAY)
    created.setUTCHours(3 + Math.floor(rand() * 15), Math.floor(rand() * 60), Math.floor(rand() * 60), 0)
    if (created.getTime() > now - 60_000) created = new Date(created.getTime() - DAY)
    const published = created.getTime() + DAY <= now ? new Date(created.getTime() + DAY) : null
    const status = rand() < 0.3 ? 'resolved' : rand() < 0.3 ? 'in_progress' : 'new'

    feedback.push({
      id: uuid(),
      hospital_id: hospitalId,
      qr_id: qrId,
      place_id: placeId,
      staff_id: null,
      rating: e.r,
      language: e.l,
      transcript: e.text,
      analysis: analysisOf(e),
      analysis_source: 'ai',
      status,
      oath_accepted: true,
      counted: true,
      quarantined: false,
      device_id_hash: `demo-${uuid()}`,
      ip_hash: `demo-${uuid()}`,
      created_at: created.toISOString(),
      updated_at: created.toISOString(),
      published_at: published ? published.toISOString() : null,
    })
  }

  return {
    hospital: { id: hospitalId, slug: h.slug, name: h.name, city: h.city, district: h.district, is_public: true },
    department: { id: departmentId, hospital_id: hospitalId, name: 'Terapiya' },
    place: { id: placeId, department_id: departmentId, name: 'Qabulxona', template: 'reception' },
    qr: { id: qrId, token: `demo-h${h.n}-reception`, kind: 'place', place_id: placeId },
    feedback,
    messages: feedback.map((r) => ({ id: uuid(), feedback_id: r.id, role: 'patient', content: r.transcript, position: 0 })),
  }
}
