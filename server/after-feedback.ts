import type { SupabaseClient } from '@supabase/supabase-js'
import { evaluateBurst, type BurstRow } from './burst.js'
import { getDb } from './db.js'
import { computeRating, countNegative30d, escalationsDue, type AlertKind } from './rating.js'

const DAY_MS = 24 * 3600_000
const ALERT_KINDS: AlertKind[] = ['negative_threshold_chief', 'negative_threshold_director']

async function quarantineBursts(db: SupabaseClient, feedbackId: string, now: Date): Promise<string | null> {
  const { data: current } = await db
    .from('feedback')
    .select('staff_id, place_id, qr_id')
    .eq('id', feedbackId)
    .maybeSingle()
  if (!current) return null

  const [column, value] = current.staff_id
    ? (['staff_id', current.staff_id] as const)
    : current.place_id
      ? (['place_id', current.place_id] as const)
      : (['qr_id', current.qr_id] as const)

  const since = new Date(now.getTime() - 14 * DAY_MS - 2 * 3600_000).toISOString()
  const { data: rows } = await db
    .from('feedback')
    .select('id, rating, ip_hash, transcript, created_at, quarantined, quarantine_reason')
    .eq(column, value)
    .is('deleted_at', null)
    .gte('created_at', since)
  const burstRows: BurstRow[] = (rows ?? []).map((r) => ({
    id: r.id,
    rating: r.rating,
    ipHash: r.ip_hash,
    transcript: r.transcript,
    createdAt: new Date(r.created_at),
    quarantined: r.quarantined || r.quarantine_reason === 'restored',
  }))

  const byReason = new Map<string, string[]>()
  for (const q of evaluateBurst(burstRows, now).quarantine) {
    const key = q.reasons.join(',')
    byReason.set(key, [...(byReason.get(key) ?? []), q.id])
  }
  for (const [reason, ids] of byReason) {
    await db.from('feedback').update({ quarantined: true, counted: false, quarantine_reason: reason }).in('id', ids)
  }
  return current.staff_id
}

async function recomputeStaff(db: SupabaseClient, staffId: string, now: Date): Promise<void> {
  const since = new Date(now.getTime() - 365 * DAY_MS).toISOString()
  const { data: rows } = await db
    .from('feedback')
    .select('rating, analysis, created_at')
    .eq('staff_id', staffId)
    .eq('counted', true)
    .eq('quarantined', false)
    .is('deleted_at', null)
    .gte('created_at', since)
  const counted = (rows ?? []).map((r) => ({
    rating: r.rating as number,
    credibility: Number((r.analysis as { credibility?: number })?.credibility ?? 0),
    createdAt: new Date(r.created_at),
  }))

  const { rating, countedTotal } = computeRating(counted, now)
  const negative30d = countNegative30d(counted, now)
  await db
    .from('staff_rating')
    .upsert({ staff_id: staffId, rating, counted_total: countedTotal, negative_30d: negative30d, updated_at: now.toISOString() })

  const { data: staff } = await db.from('staff').select('hospital_id').eq('id', staffId).maybeSingle()
  if (!staff) return
  const { data: settings } = await db
    .from('hospital_settings')
    .select('chief_threshold, director_threshold')
    .eq('hospital_id', staff.hospital_id)
    .maybeSingle()
  const { data: recent } = await db
    .from('alerts')
    .select('kind')
    .eq('staff_id', staffId)
    .in('kind', ALERT_KINDS)
    .gte('created_at', new Date(now.getTime() - 30 * DAY_MS).toISOString())

  const due = escalationsDue({
    negative30d,
    chiefThreshold: settings?.chief_threshold ?? 5,
    directorThreshold: settings?.director_threshold ?? 15,
    recentKinds: new Set((recent ?? []).map((a) => a.kind as AlertKind)),
  })
  if (due.length) {
    await db.from('alerts').insert(
      due.map((d) => ({ hospital_id: staff.hospital_id, to_role: d.toRole, staff_id: staffId, kind: d.kind, payload: { negative30d } })),
    )
  }
}

export async function afterFeedbackChange(input: { feedbackId?: string; staffId?: string | null }): Promise<void> {
  try {
    const db = getDb()
    const now = new Date()
    let staffId = input.staffId ?? null
    if (input.feedbackId) staffId = (await quarantineBursts(db, input.feedbackId, now)) ?? staffId
    if (staffId) await recomputeStaff(db, staffId, now)
  } catch (e) {
    console.error(JSON.stringify({ event: 'after_feedback_failed', code: e instanceof Error ? e.name : 'unknown' }))
  }
}
