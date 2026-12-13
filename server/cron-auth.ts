import { timingSafeEqual } from 'node:crypto'

export function isCronAuthorised(req: Request, secret: string | undefined = process.env.CRON_SECRET): boolean {
  if (!secret) return false
  const bearer = req.headers.get('authorization')
  const given = bearer?.startsWith('Bearer ') ? bearer.slice(7).trim() : req.headers.get('x-cron-secret')
  if (!given) return false
  const a = Buffer.from(secret)
  const b = Buffer.from(given)
  return a.length === b.length && timingSafeEqual(a, b)
}
