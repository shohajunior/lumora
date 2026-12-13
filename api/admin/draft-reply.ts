import { z } from 'zod'
import { getAi } from '../../server/ai/index.js'
import type { FeedbackAnalysis } from '../../server/ai/schema.js'
import { getDb } from '../../server/db.js'
import { buildDraftContents, DRAFT_JSON_SCHEMA, DRAFT_SYSTEM, parseDraft } from '../../server/draft-reply.js'
import { handle, HttpError, json, readJson } from '../../server/http.js'
import { checkRateLimits } from '../../server/rate.js'
import { requireStaff } from '../../server/staff-auth.js'

const Body = z.object({ id: z.string().uuid(), lang: z.enum(['uz', 'ru', 'en']) })

export const POST = handle(async (req) => {
  const staff = await requireStaff(req, ['chief', 'director'])
  const body = await readJson(req, Body)

  const limit = await checkRateLimits([{ key: `draft:user:${staff.userId}`, max: 40, window_seconds: 3600 }], true)
  if (!limit.allowed) throw new HttpError(429, 'rate_limited')

  const { data: row } = await getDb().from('feedback').select('hospital_id, analysis').eq('id', body.id).maybeSingle()
  if (!row || row.hospital_id !== staff.hospitalId) throw new HttpError(404, 'not_found')
  const a = row.analysis as FeedbackAnalysis

  let reply: string | null = null
  try {
    const raw = await getAi().generateJson(
      DRAFT_SYSTEM,
      buildDraftContents({ lang: body.lang, title: a.title, summary: a.translations[body.lang] ?? a.summary, action: a.recommended_action }),
      DRAFT_JSON_SCHEMA as unknown as Record<string, unknown>,
    )
    reply = parseDraft(raw, body.lang)
  } catch (e) {
    console.error(JSON.stringify({ event: 'draft_failed', code: e instanceof Error ? e.message : 'unknown' }))
  }
  if (!reply) throw new HttpError(502, 'draft_failed')
  return json({ reply })
})
