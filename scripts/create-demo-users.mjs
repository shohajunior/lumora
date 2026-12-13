import { randomBytes } from 'node:crypto'
import { appendFileSync, readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const HOSPITAL_ID = '00000000-0000-4000-8000-0000000000a1'
const KARIMOVA_STAFF_ID = '00000000-0000-4000-8000-0000000000c1'

// node --env-file=.env scripts/create-demo-users.mjs --only=moderator   creates just that role.
// Without --only it handles all demo roles. A new random password is written to .env only for a user that is created now.
const only = process.argv.find((a) => a.startsWith('--only='))?.slice('--only='.length)

const ALL_USERS = [
  { email: 'chief@medovoz.demo', role: 'chief', env: 'DEMO_CHIEF_PASSWORD', staffId: null },
  { email: 'director@medovoz.demo', role: 'director', env: 'DEMO_DIRECTOR_PASSWORD', staffId: null },
  { email: 'moderator@medovoz.demo', role: 'moderator', env: 'DEMO_MODERATOR_PASSWORD', staffId: null },
  { email: 'karimova@medovoz.demo', role: 'doctor', env: 'DEMO_DOCTOR_PASSWORD', staffId: KARIMOVA_STAFF_ID },
]

const USERS = only ? ALL_USERS.filter((u) => u.role === only) : ALL_USERS
if (USERS.length === 0) throw new Error(`no demo user with role "${only}"`)

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })

const { data: existing, error: listError } = await db.auth.admin.listUsers({ perPage: 200 })
if (listError) throw listError

let created = 0
for (const u of USERS) {
  let user = existing.users.find((x) => x.email === u.email)
  let password = process.env[u.env]
  if (!password && !user) {
    password = randomBytes(12).toString('base64url')
    appendFileSync('.env', `${u.env}=${password}\n`)
  }

  if (!user) {
    const { data, error } = await db.auth.admin.createUser({ email: u.email, password, email_confirm: true })
    if (error) throw error
    user = data.user
    created++
  }

  const { error: profileError } = await db
    .from('profiles')
    .upsert({ user_id: user.id, hospital_id: HOSPITAL_ID, role: u.role, staff_id: u.staffId })
  if (profileError) throw profileError

  if (u.staffId) await db.from('staff').update({ user_id: user.id }).eq('id', u.staffId)
}

console.log(`demo users ready (${created} created, ${USERS.length - created} already existed). Passwords are in .env.`)
