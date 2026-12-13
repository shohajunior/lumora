import { z } from 'zod'
import { getBaseEnv } from '../server/env.js'
import { afterFeedbackChange } from '../server/after-feedback.js'
import { getDb } from '../server/db.js'
import { handle, HttpError, json } from '../server/http.js'
import { isEditable, toMyFeedbackItem } from '../server/my-feedback.js'
import { readSession } from '../server/session.js'
import type { FeedbackAnalysis } from '../server/ai/schema.js'

const COLUMNS = 'id, created_at, rating, status, analysis, device_id_hash, deleted_at, staff_id'
const THIRTY_DAYS_MS = 30 * 24 * 3600_000

export const GET = handle(async (req) => {
  const env = getBaseEnv()
  const session = readSession(req, env.SESSION_SECRET, Math.floor(Date.now() / 1000))
  const db = getDb()
  const now = new Date()

  const { data: rows, error } = await db
    .from('feedback')
    .select(COLUMNS)
    .eq('device_id_hash', session.deviceHash)
    .eq('hospital_id', session.hospitalId)
    .is('deleted_at', null)
    .gte('created_at', new Date(now.getTime() - THIRTY_DAYS_MS).toISOString())
    .order('created_at', { ascending: false })
    .limit(10)
  if (error) throw new Error(`my-feedback list failed: ${error.code ?? error.message}`)

  const ids = (rows ?? []).map((r) => r.id as string)
  const latestReply = new Map<string, string>()
  if (ids.length) {
    const { data: replies } = await db
      .from('replies')
      .select('feedback_id, text, created_at')
      .in('feedback_id', ids)
      .order('created_at', { ascending: false })
    for (const r of replies ?? []) if (!latestReply.has(r.feedback_id)) latestReply.set(r.feedback_id, r.text)
  }

  const items = (rows ?? []).map((r) =>
    toMyFeedbackItem(
      { ...r, analysis: r.analysis as FeedbackAnalysis },
      latestReply.get(r.id) ?? null,
      session.lang,
      session.deviceHash,
      now,
    ),
  )
  return json({ items }, 200, { 'cache-control': 'no-store' })
})

export const DELETE = handle(async (req) => {
  const env = getBaseEnv()
  const session = readSession(req, env.SESSION_SECRET, Math.floor(Date.now() / 1000))
  const id = new URL(req.url).searchParams.get('id') ?? ''
  if (!z.string().uuid().safeParse(id).success) throw new HttpError(400, 'bad_request')

  const db = getDb()
  const { data: row } = await db.from('feedback').select(COLUMNS).eq('id', id).maybeSingle()

  if (!row || row.deleted_at || row.device_id_hash !== session.deviceHash) throw new HttpError(404, 'not_found')
  if (!isEditable(row, session.deviceHash, new Date())) throw new HttpError(409, 'not_editable')

  const { error } = await db.from('feedback').update({ deleted_at: new Date().toISOString() }).eq('id', id)
  if (error) throw new HttpError(503, 'save_failed')
  await afterFeedbackChange({ staffId: row.staff_id })
  return new Response(null, { status: 204 })
})
