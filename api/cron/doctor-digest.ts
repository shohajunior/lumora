import { buildDigests } from '../../server/digest.js'
import { isCronAuthorised } from '../../server/cron-auth.js'
import { getDb } from '../../server/db.js'
import { handle, HttpError, json } from '../../server/http.js'
import { isVisibleToDoctor } from '../../server/reply.js'

const HOUR = 3600_000

export const GET = handle(async (req) => {
  if (!isCronAuthorised(req)) throw new HttpError(401, 'unauthorized')

  const db = getDb()
  const now = new Date()
  const { data: rows, error } = await db
    .from('feedback')
    .select('staff_id, rating, analysis, counted, quarantined, deleted_at')
    .not('staff_id', 'is', null)
    .eq('counted', true)
    .eq('quarantined', false)
    .is('deleted_at', null)
    .gte('created_at', new Date(now.getTime() - 48 * HOUR).toISOString())
    .lt('created_at', new Date(now.getTime() - 24 * HOUR).toISOString())
    .limit(5000)
  if (error) throw new HttpError(500, 'digest_query_failed')

  const digests = buildDigests(
    (rows ?? [])
      .filter((r) => isVisibleToDoctor({ ...r, analysis: r.analysis as { category?: string; urgency?: string } | null }))
      .map((r) => ({ staffId: r.staff_id as string, rating: r.rating as number, category: String((r.analysis as { category?: string })?.category ?? 'other') })),
  )
  if (digests.size === 0) return json({ created: 0 })

  const ids = [...digests.keys()]
  const { data: recent } = await db
    .from('alerts')
    .select('staff_id')
    .eq('kind', 'doctor_digest')
    .in('staff_id', ids)
    .gte('created_at', new Date(now.getTime() - 20 * HOUR).toISOString())
  const already = new Set((recent ?? []).map((a) => a.staff_id as string))

  const { data: staff } = await db.from('staff').select('id, hospital_id').in('id', ids)
  const inserts = (staff ?? [])
    .filter((s) => !already.has(s.id))
    .map((s) => ({
      hospital_id: s.hospital_id,
      to_role: 'doctor',
      staff_id: s.id,
      kind: 'doctor_digest',
      payload: digests.get(s.id),
      delivered_at: now.toISOString(),
    }))
  if (inserts.length > 0) {
    const { error: insertError } = await db.from('alerts').insert(inserts)
    if (insertError) throw new HttpError(500, 'digest_insert_failed')
  }
  return json({ created: inserts.length })
})
