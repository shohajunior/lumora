import { isCronAuthorised } from '../../server/cron-auth.js'
import { getDb } from '../../server/db.js'
import { handle, HttpError, json } from '../../server/http.js'
import { purgeCutoffs } from '../../server/purge.js'

export const GET = handle(async (req) => {
  if (!isCronAuthorised(req)) throw new HttpError(401, 'unauthorized')
  const db = getDb()
  const cutoff = purgeCutoffs(new Date())

  const reviews = await db.from('feedback').delete({ count: 'exact' }).not('deleted_at', 'is', null).lt('deleted_at', cutoff.reviews)
  if (reviews.error) throw new HttpError(500, 'purge_reviews_failed')
  const events = await db.from('rate_events').delete({ count: 'exact' }).lt('created_at', cutoff.rateEvents)
  if (events.error) throw new HttpError(500, 'purge_events_failed')

  return json({ reviews: reviews.count ?? 0, rateEvents: events.count ?? 0 })
})
