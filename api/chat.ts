import { buildClarifyContents, READY_MARKER } from '../server/ai/prompts.js'
import { getAi } from '../server/ai/index.js'
import { ChatRequestSchema, CONFIDENCE_THRESHOLD, parseConfidencePrefix, shouldForceReady } from '../server/chat-rules.js'
import { hashIp } from '../server/crypto.js'
import { getBaseEnv } from '../server/env.js'
import { hospitalContext } from '../server/hospital-context.js'
import { getClientIp, handle, HttpError, readJson } from '../server/http.js'
import { aiRateRules, checkRateLimits } from '../server/rate.js'
import { readSession } from '../server/session.js'
import { redactPii } from '../server/text/pii.js'

const textResponse = (body: BodyInit) =>
  new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } })

export const POST = handle(async (req) => {
  const env = getBaseEnv()
  const session = readSession(req, env.SESSION_SECRET, Math.floor(Date.now() / 1000))
  const body = await readJson(req, ChatRequestSchema)

  const ipHash = hashIp(getClientIp(req), env.IP_SALT_SECRET, new Date())
  const limit = await checkRateLimits(aiRateRules('chat', session.deviceHash, ipHash), true)
  if (!limit.allowed) throw new HttpError(429, 'rate_limited')

  if (shouldForceReady(body.messages)) return textResponse(READY_MARKER)

  const messages = body.messages.map((m) => ({ ...m, content: redactPii(m.content).text }))
  const contents = buildClarifyContents({
    place: session.placeLabel ?? 'hospital',
    rating: body.rating,
    messages,
    uiLang: session.lang,
    hospital: await hospitalContext(session.hospitalId),
  })

  const iterator = getAi().streamClarify(contents)[Symbol.asyncIterator]()
  let head = ''
  let rest = ''
  try {
    for (;;) {
      const r = await iterator.next()
      if (r.done) break
      head += r.value
      const parsed = parseConfidencePrefix(head)
      if (parsed.state === 'pending') continue
      if (parsed.confidence !== null && parsed.confidence >= CONFIDENCE_THRESHOLD) return textResponse(READY_MARKER)
      rest = parsed.rest
      if (rest.trim()) break
    }
  } catch {
    return textResponse(READY_MARKER)
  }
  if (!rest.trim() || rest.includes(READY_MARKER)) return textResponse(READY_MARKER)

  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(rest.trimStart()))
      try {
        for (let r = await iterator.next(); !r.done; r = await iterator.next()) {
          controller.enqueue(encoder.encode(r.value))
        }
      } catch {
        controller.close()
        return
      }
      controller.close()
    },
  })
  return textResponse(stream)
})
