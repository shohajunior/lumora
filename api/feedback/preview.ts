import { getAi } from '../../server/ai/index.js'
import { buildAnalyzeContents } from '../../server/ai/prompts.js'
import { fallbackAnalysis, parseAnalysis, type FeedbackAnalysis } from '../../server/ai/schema.js'
import { hashMessages, signAnalysis } from '../../server/ai/sign.js'
import { ChatRequestSchema, transcriptOf } from '../../server/chat-rules.js'
import { hashIp } from '../../server/crypto.js'
import { applyGrounding } from '../../server/grounding.js'
import { applyVerification, buildVerifyContents, parseVerify, VERIFY_JSON_SCHEMA, VERIFY_SYSTEM } from '../../server/verify.js'
import { getBaseEnv } from '../../server/env.js'
import { getClientIp, handle, HttpError, json, readJson } from '../../server/http.js'
import { aiRateRules, checkRateLimits } from '../../server/rate.js'
import { readSession } from '../../server/session.js'
import { redactPii } from '../../server/text/pii.js'
import { maskProfanity } from '../../server/text/profanity.js'

export const POST = handle(async (req) => {
  const env = getBaseEnv()
  const session = readSession(req, env.SESSION_SECRET, Math.floor(Date.now() / 1000))
  const body = await readJson(req, ChatRequestSchema)

  const ipHash = hashIp(getClientIp(req), env.IP_SALT_SECRET, new Date())
  const limit = await checkRateLimits(aiRateRules('preview', session.deviceHash, ipHash), true)
  if (!limit.allowed) throw new HttpError(429, 'rate_limited')

  const transcript = transcriptOf(body.messages)
  const patientText = body.messages.filter((m) => m.role === 'patient').map((m) => redactPii(m.content).text).join('\n')
  const hadProfanity = maskProfanity(patientText).hadProfanity

  let analysis: FeedbackAnalysis | null = null
  try {
    const contents = buildAnalyzeContents({
      place: session.placeLabel ?? 'hospital',
      rating: body.rating,
      uiLang: session.lang,
      messages: body.messages.map((m) => ({ ...m, content: redactPii(m.content).text })),
    })
    analysis = parseAnalysis(await getAi().analyze(contents))
  } catch {
    analysis = null
  }

  if (analysis) {
    try {
      const raw = await Promise.race([
        getAi().generateJson(VERIFY_SYSTEM, buildVerifyContents(patientText, analysis.translations.ru), VERIFY_JSON_SCHEMA as unknown as Record<string, unknown>, { fast: true }),
        new Promise<string>((_, reject) => setTimeout(() => reject(new Error('verify_timeout')), 7000)),
      ])
      analysis = applyVerification(analysis, parseVerify(raw))
    } catch {
      analysis = analysis
    }
  }

  const analysisSource = analysis ? 'ai' : 'fallback'
  const final = analysis
    ? applyGrounding(analysis, patientText, session.placeLabel ?? '')
    :
    fallbackAnalysis({
      transcript,
      rating: body.rating as 1 | 2 | 3 | 4 | 5,
      lang: session.lang,
      hadProfanity,
    })

  const issuedAt = Math.floor(Date.now() / 1000)
  const signature = signAnalysis(
    {
      analysis: final,
      analysisSource,
      rating: body.rating,
      messagesHash: hashMessages(body.messages),
      qrId: session.qrId,
      hospitalId: session.hospitalId,
      placeId: session.placeId,
      staffId: session.staffId,
      deviceHash: session.deviceHash,
      iat: issuedAt,
    },
    env.SESSION_SECRET,
  )
  return json({ analysis: final, analysisSource, signature, issuedAt })
})
