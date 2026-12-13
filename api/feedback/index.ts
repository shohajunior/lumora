import { z } from 'zod'
import { FeedbackAnalysisSchema } from '../../server/ai/schema.js'
import { hashMessages, isFresh, SIGNATURE_PATTERN, verifyAnalysis } from '../../server/ai/sign.js'
import { ChatRequestSchema } from '../../server/chat-rules.js'
import { hashIp } from '../../server/crypto.js'
import { getDb } from '../../server/db.js'
import { getBaseEnv } from '../../server/env.js'
import { afterFeedbackChange } from '../../server/after-feedback.js'
import { buildFeedbackRow } from '../../server/feedback.js'
import { getClientIp, handle, HttpError, json, readJson } from '../../server/http.js'
import { checkRateLimits, submitRateRules } from '../../server/rate.js'
import { isEditable } from '../../server/my-feedback.js'
import { readSession } from '../../server/session.js'
import { maskProfanity } from '../../server/text/profanity.js'
import { redactPii } from '../../server/text/pii.js'

const Body = ChatRequestSchema.safeExtend({
  analysis: FeedbackAnalysisSchema,
  analysisSource: z.enum(['ai', 'fallback']),
  signature: z.string().regex(SIGNATURE_PATTERN),
  issuedAt: z.number().int(),
  oathAccepted: z.boolean(),
  replacesId: z.string().uuid().optional(),
})

export const POST = handle(async (req) => {
  const env = getBaseEnv()
  const session = readSession(req, env.SESSION_SECRET, Math.floor(Date.now() / 1000))
  const body = await readJson(req, Body)

  if (!body.oathAccepted) throw new HttpError(400, 'oath_required')
  const nowSec = Math.floor(Date.now() / 1000)
  const signed = {
    analysis: body.analysis,
    analysisSource: body.analysisSource,
    rating: body.rating,
    messagesHash: hashMessages(body.messages),
    qrId: session.qrId,
    hospitalId: session.hospitalId,
    placeId: session.placeId,
    staffId: session.staffId,
    deviceHash: session.deviceHash,
    iat: body.issuedAt,
  }
  if (!verifyAnalysis(signed, body.signature, env.SESSION_SECRET)) throw new HttpError(400, 'analysis_tampered')
  if (!isFresh(body.issuedAt, nowSec)) throw new HttpError(400, 'analysis_expired')

  const db = getDb()
  if (body.replacesId) {
    const { data: target } = await db
      .from('feedback')
      .select('device_id_hash, status, created_at, deleted_at, hospital_id, qr_id')
      .eq('id', body.replacesId)
      .maybeSingle()

    if (!target || target.qr_id !== session.qrId || target.hospital_id !== session.hospitalId || !isEditable(target, session.deviceHash, new Date())) {
      throw new HttpError(409, 'not_editable')
    }
  }

  const ipHash = hashIp(getClientIp(req), env.IP_SALT_SECRET, new Date())
  const limit = await checkRateLimits(
    submitRateRules({
      signature: body.signature,
      qrId: session.qrId,
      deviceHash: session.deviceHash,
      ipHash,
      replacesId: body.replacesId ?? null,
    }),
    true,
  )
  if (!limit.allowed && limit.key.startsWith('used:')) throw new HttpError(400, 'signature_used')
  if (!limit.allowed && limit.key.startsWith('replace:')) throw new HttpError(409, 'not_editable')
  if (!limit.allowed) {
    return json({ error: { code: 'rate_limited', message: 'rate_limited', retryAfterSeconds: limit.retryAfterSeconds } }, 429)
  }

  const row = buildFeedbackRow({
    session,
    rating: body.rating,
    messages: body.messages,
    analysis: body.analysis,
    analysisSource: body.analysisSource,
    ipHash,
  })
  const { data, error } = await db.from('feedback').insert(row).select('id').single()
  if (error || !data) throw new HttpError(503, 'save_failed')

  const history = body.messages.map((m, position) => ({
    feedback_id: data.id as string,
    role: m.role,
    content: maskProfanity(redactPii(m.content).text).text,
    position,
  }))
  const { error: msgError } = await db.from('feedback_messages').insert(history)
  if (msgError) {
    await db.from('feedback').delete().eq('id', data.id) 
    throw new HttpError(503, 'save_failed')
  }

  if (body.replacesId) {
    await db.from('feedback').update({ deleted_at: new Date().toISOString() }).eq('id', body.replacesId)
  }

  await afterFeedbackChange({ feedbackId: data.id as string })

  return json({ id: data.id, patientReply: body.analysis.patient_reply }, 201)
})
