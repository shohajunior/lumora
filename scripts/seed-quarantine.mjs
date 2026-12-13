import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { buildQuarantineRows } from './demo-quarantine.mjs'

// Puts six suspicious reviews into the moderator's queue (quarantine) of "Shifo klinikasi".
//   node --env-file=.env scripts/seed-quarantine.mjs            add them (replaces the previous ones)
//   node --env-file=.env scripts/seed-quarantine.mjs --reset    remove them
//   node scripts/seed-quarantine.mjs --dry-run                  print what would be added, no database
const dry = process.argv.includes('--dry-run')
const reset = process.argv.includes('--reset')
const HOSPITAL_ID = '00000000-0000-4000-8000-0000000000a1'

const { rows, messages } = buildQuarantineRows(Date.now(), randomUUID)
if (dry) {
  for (const r of rows) console.log(`${r.rating}★ ${r.quarantine_reason} | ${r.transcript}`)
  process.exit(0)
}

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const must = ({ error }) => {
  if (error) throw error
}

must(await db.from('feedback').delete().eq('hospital_id', HOSPITAL_ID).like('device_id_hash', 'demo-quarantine-%'))
if (reset) {
  console.log('moderator demo reviews removed')
  process.exit(0)
}
must(await db.from('feedback').insert(rows))
must(await db.from('feedback_messages').insert(messages))
console.log(`added ${rows.length} reviews to the moderator queue (5 in one burst, 1 single)`)
