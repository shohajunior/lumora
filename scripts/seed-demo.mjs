import { randomInt, randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { seedPro } from './demo-pro.mjs'
import { NEGATIVE, NEUTRAL, POSITIVE, analysisOf } from './demo-templates.mjs'

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })

const HOSPITAL_ID = '00000000-0000-4000-8000-0000000000a1'
const QR = (n) => `00000000-0000-4000-8000-0000000000e${n}`
const PLACE_QRS = [
  { qr: QR(1), place: '00000000-0000-4000-8000-0000000000b1' },
  { qr: QR(2), place: '00000000-0000-4000-8000-0000000000b2' },
  { qr: QR(3), place: '00000000-0000-4000-8000-0000000000b3' },
  { qr: QR(4), place: '00000000-0000-4000-8000-0000000000b4' },
  { qr: QR(5), place: '00000000-0000-4000-8000-0000000000b5' },
  { qr: QR(6), place: '00000000-0000-4000-8000-0000000000b6' },
]
const DOCTORS = {
  karimova: { qr: QR(7), staff: '00000000-0000-4000-8000-0000000000c1' },
  rahimov: { qr: QR(8), staff: '00000000-0000-4000-8000-0000000000c2' },
  tursunova: { qr: QR(9), staff: '00000000-0000-4000-8000-0000000000c3' },
}

if (process.argv.includes('--reset')) {
  const { error } = await db.from('feedback').delete().like('device_id_hash', 'demo-%').eq('hospital_id', HOSPITAL_ID)
  if (error) throw error
  await db.from('alerts').delete().eq('hospital_id', HOSPITAL_ID).like('kind', 'negative_threshold%')
  await db.from('staff_rating').delete().in('staff_id', Object.values(DOCTORS).map((d) => d.staff))
  console.log('demo data removed')
  process.exit(0)
}

const pick = (arr) => arr[randomInt(arr.length)]
const NOW = Date.now()
const DAY = 24 * 3600_000

function randomTimestamp() {
  for (;;) {
    const day = new Date(NOW - randomInt(30) * DAY)
    day.setUTCHours(3 + randomInt(15), randomInt(60), randomInt(60), 0)
    if (day.getTime() < NOW - 60_000) return day
  }
}

function buildRow(e, target) {
  const created = randomTimestamp()
  const counted = e.cred >= 60
  const publishable = counted && e.cat !== 'informal_payment' && e.urg !== 'critical'
  const published = publishable && created.getTime() + DAY <= NOW ? new Date(created.getTime() + DAY) : null
  return {
    id: randomUUID(),
    hospital_id: HOSPITAL_ID,
    qr_id: target.qr,
    place_id: target.place ?? null,
    staff_id: target.staff ?? null,
    rating: e.r,
    language: e.l,
    transcript: e.text,
    analysis: analysisOf(e),
    analysis_source: 'ai',
    status: Math.random() < 0.3 ? 'resolved' : Math.random() < 0.3 ? 'in_progress' : 'new',
    oath_accepted: true,
    counted,
    quarantined: false,
    device_id_hash: `demo-${randomUUID()}`,
    ip_hash: `demo-${randomUUID()}`,
    created_at: created.toISOString(),
    updated_at: created.toISOString(),
    published_at: published ? published.toISOString() : null,
  }
}

const plan = []
const addMany = (list, count, target) => {
  for (let i = 0; i < count; i++) plan.push({ e: pick(list), target })
}
const hardNegative = NEGATIVE.filter((e) => e.cat !== 'informal_payment')
const strongPositive = POSITIVE.filter((e) => e.r === 5)
const solidPositive = POSITIVE.filter((e) => e.cred >= 60)
const counted = (list) => list.filter((e) => e.cred >= 60)

addMany(counted(hardNegative), 4, DOCTORS.rahimov)
addMany(solidPositive, 8, DOCTORS.rahimov)
addMany(counted(NEUTRAL), 3, DOCTORS.rahimov)

addMany(strongPositive, 13, DOCTORS.karimova)
addMany(counted(NEUTRAL), 1, DOCTORS.karimova)

addMany(solidPositive, 5, DOCTORS.tursunova)
addMany(counted(NEUTRAL), 2, DOCTORS.tursunova)
addMany(counted(hardNegative), 3, DOCTORS.tursunova)

const informal = NEGATIVE.find((e) => e.cat === 'informal_payment')
const doctorRows = plan.length
for (let i = 0; i < 2; i++) plan.push({ e: informal, target: pick(PLACE_QRS) })
while (plan.length < 200) {
  const roll = Math.random()
  const list = roll < 0.35 ? hardNegative : roll < 0.5 ? NEUTRAL : POSITIVE
  plan.push({ e: pick(list), target: pick(PLACE_QRS) })
}

const rows = plan.map(({ e, target }) => buildRow(e, target))
const messages = rows.map((r) => ({ id: randomUUID(), feedback_id: r.id, role: 'patient', content: r.transcript, position: 0 }))

for (let i = 0; i < rows.length; i += 50) {
  const { error } = await db.from('feedback').insert(rows.slice(i, i + 50))
  if (error) throw error
}
for (let i = 0; i < messages.length; i += 100) {
  const { error } = await db.from('feedback_messages').insert(messages.slice(i, i + 100))
  if (error) throw error
}

function computeRating(list) {
  if (list.length < 5) return { rating: null, countedTotal: list.length }
  let w = 0
  let s = 0
  for (const r of list) {
    const age = Math.max(0, (NOW - new Date(r.created_at).getTime()) / DAY)
    const weight = (r.analysis.credibility / 100) * 0.5 ** (age / 90)
    s += r.rating * weight
    w += weight
  }
  return { rating: Math.round((s / w) * 10) / 10, countedTotal: list.length }
}
for (const [name, d] of Object.entries(DOCTORS)) {
  const mine = rows.filter((r) => r.staff_id === d.staff && r.counted)
  const { rating, countedTotal } = computeRating(mine)
  const negative = mine.filter((r) => r.rating <= 2 && NOW - new Date(r.created_at).getTime() <= 30 * DAY).length
  await db.from('staff_rating').upsert({ staff_id: d.staff, rating, counted_total: countedTotal, negative_30d: negative, updated_at: new Date().toISOString() })
  console.log(`${name}: rating ${rating ?? 'n/a'}, counted ${countedTotal}, negative_30d ${negative}`)
}
console.log(`seeded ${rows.length} reviews (${doctorRows} doctor-related, ${rows.length - doctorRows} for places)`)
if (await seedPro(db, HOSPITAL_ID)) console.log('Shifo klinikasi is a Pro partner for a year')
