import { getDb } from '../../server/db.js'
import { handle, HttpError, json, readJson } from '../../server/http.js'
import { isPro, profileToRow, ProfileSchema } from '../../server/pro.js'
import { loadOwnProfile } from '../../server/pro-db.js'
import { requireStaff } from '../../server/staff-auth.js'

export const GET = handle(async (req) => {
  const staff = await requireStaff(req, ['chief', 'director'])
  const { proUntil, profile } = await loadOwnProfile(getDb(), staff.hospitalId)
  return json({ pro: isPro(proUntil), proUntil, profile })
})

export const POST = handle(async (req) => {
  const staff = await requireStaff(req, ['chief', 'director'])
  const profile = await readJson(req, ProfileSchema)
  const db = getDb()

  const { proUntil } = await loadOwnProfile(db, staff.hospitalId)
  if (!isPro(proUntil)) throw new HttpError(403, 'pro_required')

  const { error } = await db.from('hospital_profiles').upsert(profileToRow(profile, staff.hospitalId, staff.userId))
  if (error) throw new HttpError(500, 'profile_save_failed')
  return json({ ok: true, profile })
})
