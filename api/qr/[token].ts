import { handle, HttpError, json } from '../../server/http.js'
import { lookupQr } from '../../server/qr.js'

export const GET = handle(async (req) => {
  const token = decodeURIComponent(new URL(req.url).pathname.split('/').pop() ?? '')
  if (!token || token.length > 64) throw new HttpError(404, 'qr_not_found')
  const qr = await lookupQr(token)
  return json(qr, 200, { 'cache-control': 'public, max-age=60' })
})
