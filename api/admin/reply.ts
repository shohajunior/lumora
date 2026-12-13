import { getDb } from '../../server/db.js'
import { handle, HttpError, json, readJson } from '../../server/http.js'
import { checkRateLimits } from '../../server/rate.js'
import { cleanReply, mayReply, ReplyBody, type ReplyTarget } from '../../server/reply.js'
import { requireStaff } from '../../server/staff-auth.js'

export const POST = handle(async (req) => {
  const staff = await requireStaff(req, ['doctor', 'chief', 'director'])
  const body = await readJson(req, ReplyBody)

  const limit = await checkRateLimits([{ key: `reply:user:${staff.userId}`, max: 30, window_seconds: 3600 }], true)
  if (!limit.allowed) throw new HttpError(429, 'rate_limited')

  const db = getDb()
  const { data: row } = await db
    .from('feedback')
    .select('id, hospital_id, staff_id, counted, quarantined, deleted_at, analysis')
    .eq('id', body.feedbackId)
    .maybeSingle()

  if (!row || !mayReply({ role: staff.role, hospitalId: staff.hospitalId, staffId: staff.staffId }, row as ReplyTarget)) {
    throw new HttpError(404, 'not_found')
  }

  const { data: mine } = await db.from('replies').select('id').eq('feedback_id', row.id).eq('author_id', staff.userId).limit(1)
  if ((mine ?? []).length > 0) throw new HttpError(409, 'already_replied')

  const { error } = await db.from('replies').insert({ feedback_id: row.id, author_id: staff.userId, text: cleanReply(body.text) })
  if (error) throw new HttpError(500, 'reply_save_failed')
  return json({ ok: true })
})
