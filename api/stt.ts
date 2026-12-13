import { hashIp } from '../server/crypto.js'
import { getBaseEnv } from '../server/env.js'
import { getClientIp, handle, HttpError, json } from '../server/http.js'
import { aiRateRules, checkRateLimits } from '../server/rate.js'
import { readSession } from '../server/session.js'
import { checkAudio, getStt } from '../server/stt.js'

export const POST = handle(async (req) => {
  const env = getBaseEnv()
  const session = readSession(req, env.SESSION_SECRET, Math.floor(Date.now() / 1000))

  const ipHash = hashIp(getClientIp(req), env.IP_SALT_SECRET, new Date())
  const limit = await checkRateLimits(aiRateRules('stt', session.deviceHash, ipHash), true)
  if (!limit.allowed) throw new HttpError(429, 'rate_limited')

  const form = await req.formData().catch(() => null)
  const audio = form?.get('audio')
  if (!(audio instanceof File)) throw new HttpError(400, 'bad_request', 'audio file is required')
  const lang = form?.get('lang')
  const language = lang === 'ru' || lang === 'en' ? lang : 'uz'

  const check = checkAudio(audio.type, audio.size)
  if (!check.ok) throw new HttpError(check.status, check.code)

  try {
    const text = await getStt().transcribe(new Uint8Array(await audio.arrayBuffer()), check.mime, language)
    return json({ text })
  } catch {
    throw new HttpError(502, 'stt_failed')
  }
})
