import { isCronAuthorised } from '../../server/cron-auth.js'
import { getDb } from '../../server/db.js'
import { handle, HttpError, json } from '../../server/http.js'
import { generateHospitalSummary } from '../../server/summary.js'

const run = handle(async (req) => {
  if (!isCronAuthorised(req)) throw new HttpError(401, 'unauthorized')

  const { data: hospitals } = await getDb().from('hospitals').select('id, slug').eq('is_public', true)
  const results: Record<string, 'updated' | 'skipped' | 'failed'> = {}
  await Promise.all(
    (hospitals ?? []).map(async (h) => {
      try {
        results[h.slug] = await generateHospitalSummary(h.id)
      } catch (e) {
        console.error(JSON.stringify({ event: 'summary_failed', slug: h.slug, code: e instanceof Error ? e.message : 'unknown' }))
        results[h.slug] = 'failed'
      }
    }),
  )
  return json({ results })
})

export const GET = run
export const POST = run
