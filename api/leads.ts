import { hashIp } from '../server/crypto.js'
import { getDb } from '../server/db.js'
import { getBaseEnv } from '../server/env.js'
import { getClientIp, handle, HttpError, json } from '../server/http.js'
import { LeadSchema } from '../server/leads.js'
import { checkRateLimits } from '../server/rate.js'
import { verifyTurnstile } from '../server/turnstile.js'

export const POST = handle(async (req) => {
  const env = getBaseEnv()
  const raw: unknown = await req.json().catch(() => null)
  const result = LeadSchema.safeParse(raw)
  if (!result.success) {
    const noContact = result.error.issues.some((i) => i.message === 'contact_required')
    throw new HttpError(400, noContact ? 'contact_required' : 'bad_request')
  }
  const parsed = result.data
  const ip = getClientIp(req)

  if (!(await verifyTurnstile(parsed.turnstileToken, ip, env.TURNSTILE_SECRET))) throw new HttpError(403, 'bot_check_failed')

  const ipHash = hashIp(ip, env.IP_SALT_SECRET, new Date())
  const limit = await checkRateLimits([{ key: `lead:ip:${ipHash}`, max: 30, window_seconds: 3600 }], true)
  if (!limit.allowed) throw new HttpError(429, 'rate_limited')

  const { error } = await getDb().from('leads').insert({
    hospital_name: parsed.hospitalName,
    contact_name: parsed.contactName,
    phone: parsed.phone ?? null,
    email: parsed.email ?? null,
    message: parsed.message ?? null,
  })
  if (error) throw new HttpError(503, 'save_failed')
  return json({ ok: true }, 201)
})
