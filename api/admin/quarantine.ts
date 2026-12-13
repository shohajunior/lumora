import { z } from 'zod'
import { afterFeedbackChange } from '../../server/after-feedback.js'
import { decisionPatch, isMissingAuditColumn, withoutAudit } from '../../server/moderation.js'
import { getDb } from '../../server/db.js'
import { handle, HttpError, json, readJson } from '../../server/http.js'
import { requireStaff } from '../../server/staff-auth.js'

const Body = z.object({ id: z.string().uuid(), action: z.enum(['restore', 'reject']) })

export const POST = handle(async (req) => {
  const staff = await requireStaff(req, ['chief', 'director', 'moderator'])
  const body = await readJson(req, Body)
  const db = getDb()

  const { data: row } = await db
    .from('feedback')
    .select('id, staff_id, hospital_id, quarantined, deleted_at')
    .eq('id', body.id)
    .maybeSingle()
  if (!row || row.hospital_id !== staff.hospitalId || row.deleted_at) throw new HttpError(404, 'not_found')
  if (!row.quarantined) throw new HttpError(409, 'not_quarantined')

  const patch = decisionPatch(body.action, staff.userId)
  let { error } = await db.from('feedback').update(patch).eq('id', row.id).eq('quarantined', true)
  // Deployed before the moderator migration: still apply the decision, just without who made it.
  if (isMissingAuditColumn(error)) ({ error } = await db.from('feedback').update(withoutAudit(patch)).eq('id', row.id).eq('quarantined', true))
  if (error) throw new Error('quarantine_update_failed')

  await afterFeedbackChange({ staffId: row.staff_id })
  return json({ ok: true })
})
