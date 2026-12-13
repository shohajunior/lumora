import { z } from 'zod'
import { hashDevice, hashIp } from '../server/crypto.js'
import { getBaseEnv } from '../server/env.js'
import { getClientIp, handle, HttpError, json, readJson } from '../server/http.js'
import { lookupQr, lookupWebTarget, parseWebTarget, placeLabelFor } from '../server/qr.js'
import { checkRateLimits, feedbackRateRules, sessionRateRules } from '../server/rate.js'
import { createSessionToken } from '../server/session.js'
import { verifyTurnstile } from '../server/turnstile.js'

const Body = z.object({
  qrToken: z.string().min(1).max(160),
  deviceId: z.string().uuid(),
  lang: z.enum(['uz', 'ru', 'en']),
  turnstileToken: z.string().min(1).max(2048),
})

export const POST = handle(async (req) => {
  const env = getBaseEnv()
  const body = await readJson(req, Body)
  const ip = getClientIp(req)

  if (!(await verifyTurnstile(body.turnstileToken, ip, env.TURNSTILE_SECRET))) {
    throw new HttpError(403, 'bot_check_failed')
  }

  const ipHash = hashIp(ip, env.IP_SALT_SECRET, new Date())

  const issued = await checkRateLimits(sessionRateRules(ipHash), true)
  if (!issued.allowed) throw new HttpError(429, 'rate_limited')

  const web = body.qrToken.startsWith('web:') ? parseWebTarget(body.qrToken) : null
  if (body.qrToken.startsWith('web:') && !web) throw new HttpError(404, 'qr_not_found')
  const qr = web ? await lookupWebTarget(web) : await lookupQr(body.qrToken)
  const deviceHash = hashDevice(body.deviceId, env.IP_SALT_SECRET)

  const quota = await checkRateLimits(feedbackRateRules({ qrId: qr.qrId, deviceHash, ipHash }), false)
  const limited = quota.allowed ? null : { retryAfterSeconds: quota.retryAfterSeconds }

  const session = createSessionToken(
    {
      qrId: qr.qrId,
      hospitalId: qr.hospital.id,
      placeId: qr.place?.id ?? null,
      staffId: qr.staff?.id ?? null,
      deviceHash,
      lang: body.lang,
      placeLabel: placeLabelFor(qr),
      ...(web ? { entry: 'web' as const } : {}),
    },
    env.SESSION_SECRET,
    Math.floor(Date.now() / 1000),
  )
  return json({ session, qr, limited, entry: web ? 'web' : 'qr' })
})
