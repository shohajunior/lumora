import { createClient } from '@supabase/supabase-js'

// Removes the demo review about late IV changes ("Родственник сообщает о двух поздних заменах капельницы...")
// from every demo hospital. Only rows made by the seeds (device_id_hash 'demo-%') are touched.
//   node --env-file=.env scripts/remove-demo-review.mjs --dry-run   show what would be removed
//   node --env-file=.env scripts/remove-demo-review.mjs             remove it
const dry = process.argv.includes('--dry-run')
const TEXT = "My father's IV was changed late twice%"

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })

const { data, error } = await db.from('feedback').select('id, hospital_id, created_at').like('device_id_hash', 'demo-%').like('transcript', TEXT)
if (error) throw error
console.log(`found ${data.length} review(s)`)
for (const r of data) console.log(`  ${r.created_at.slice(0, 10)}  ${r.hospital_id}`)
if (dry || data.length === 0) process.exit(0)

// messages and analysis rows go with it (on delete cascade)
const del = await db.from('feedback').delete().in('id', data.map((r) => r.id))
if (del.error) throw del.error
console.log('removed')
