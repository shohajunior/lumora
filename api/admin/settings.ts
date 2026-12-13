import { getDb } from '../../server/db.js'
import { handle, HttpError, json, readJson } from '../../server/http.js'
import { requireStaff } from '../../server/staff-auth.js'
import { ThresholdsSchema } from '../../server/thresholds.js'

export const POST = handle(async (req) => {
  const staff = await requireStaff(req, ['chief', 'director'])
  const { chiefThreshold, directorThreshold } = await readJson(req, ThresholdsSchema)

  const { error } = await getDb()
    .from('hospital_settings')
    .upsert({ hospital_id: staff.hospitalId, chief_threshold: chiefThreshold, director_threshold: directorThreshold })
  if (error) throw new HttpError(500, 'settings_save_failed')

  return json({ ok: true, chiefThreshold, directorThreshold })
})
