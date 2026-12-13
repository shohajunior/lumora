import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { DEMO_HOSPITALS, buildHospital, makeRng } from './demo-hospitals.mjs'
import { PRO_PROFILES, seedPro } from './demo-pro.mjs'

const dry = process.argv.includes('--dry-run')
const reset = process.argv.includes('--reset')
const db = dry ? null : createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })

const must = ({ error }) => {
  if (error) throw error
}
const chunks = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size))
const now = Date.now()

for (const spec of DEMO_HOSPITALS) {
  const built = buildHospital(spec, makeRng(spec.n * 7919), randomUUID, now)

  if (dry) {
    const published = built.feedback.filter((r) => r.published_at)
    const avg = published.reduce((s, r) => s + r.rating, 0) / Math.max(1, published.length)
    const pro = PRO_PROFILES[built.hospital.id] ? ', Pro partner' : ''
    console.log(`${built.hospital.name} (${built.hospital.city}): ${built.feedback.length} reviews, ${published.length} published, average ${avg.toFixed(1)}${pro}`)
    continue
  }

  must(await db.from('hospitals').delete().eq('id', built.hospital.id))
  if (reset) {
    console.log(`removed ${built.hospital.name}`)
    continue
  }

  must(await db.from('hospitals').insert(built.hospital))
  must(await db.from('departments').insert(built.department))
  must(await db.from('places').insert(built.place))
  must(await db.from('qr_codes').insert(built.qr))
  for (const part of chunks(built.feedback, 50)) must(await db.from('feedback').insert(part))
  for (const part of chunks(built.messages, 100)) must(await db.from('feedback_messages').insert(part))
  const pro = (await seedPro(db, built.hospital.id, now)) ? ', Pro partner' : ''
  console.log(`seeded ${built.hospital.name}: ${built.feedback.length} reviews${pro}`)
}

if (!dry && !reset) {
  console.log('Next: create the AI summaries and highlights for the new hospitals with')
  console.log('  curl -X POST https://<your-domain>/api/admin/summarize -H "x-cron-secret: $CRON_SECRET"')
}
