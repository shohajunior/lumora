import { z } from 'zod'
import { getAi } from '../../server/ai/index.js'
import type { FeedbackAnalysis } from '../../server/ai/schema.js'
import { getDb } from '../../server/db.js'
import { handle, HttpError, json, readJson } from '../../server/http.js'
import { checkRateLimits } from '../../server/rate.js'
import { buildReportContents, computeCategoryStats, parseReportAi, REPORT_JSON_SCHEMA, REPORT_SYSTEM, type ReportLine } from '../../server/report.js'
import { requireStaff } from '../../server/staff-auth.js'

const Body = z.object({ lang: z.enum(['uz', 'ru', 'en']) })

export const POST = handle(async (req) => {
  const staff = await requireStaff(req, ['chief', 'director'])
  const { lang } = await readJson(req, Body)

  const limit = await checkRateLimits([{ key: `report:user:${staff.userId}`, max: 12, window_seconds: 3600 }], true)
  if (!limit.allowed) throw new HttpError(429, 'rate_limited')

  const db = getDb()
  const now = new Date()
  const since = new Date(now.getTime() - 14 * 86400_000).toISOString()
  const [{ data: rows }, { data: departments }] = await Promise.all([
    db
      .from('feedback')
      .select('rating, analysis, created_at, place_id, staff_id')
      .eq('hospital_id', staff.hospitalId)
      .eq('counted', true)
      .eq('quarantined', false)
      .is('deleted_at', null)
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(1000),
    db.from('departments').select('id, name').eq('hospital_id', staff.hospitalId),
  ])
  const depIds = (departments ?? []).map((d) => d.id)
  const [{ data: places }, { data: people }] = await Promise.all([
    db.from('places').select('id, name, department_id').in('department_id', depIds),
    db.from('staff').select('id, department_id').eq('hospital_id', staff.hospitalId),
  ])
  const depName = new Map((departments ?? []).map((d) => [d.id, d.name as string]))
  const placeLabel = new Map((places ?? []).map((p) => [p.id, [depName.get(p.department_id), p.name].filter(Boolean).join(' · ')]))
  const staffDep = new Map((people ?? []).map((s) => [s.id, s.department_id ? depName.get(s.department_id) ?? '' : '']))

  const all = (rows ?? []).map((r) => ({ ...r, analysis: r.analysis as FeedbackAnalysis }))
  const { total, stats } = computeCategoryStats(
    all.map((r) => ({ category: r.analysis.category, urgency: r.analysis.urgency, createdAt: new Date(r.created_at) })),
    now,
  )

  const weekAgo = now.getTime() - 7 * 86400_000
  const lines: ReportLine[] = all
    .filter((r) => new Date(r.created_at).getTime() >= weekAgo)
    .map((r) => ({
      rating: r.rating,
      category: r.analysis.category,
      where: (r.place_id ? placeLabel.get(r.place_id) : r.staff_id ? staffDep.get(r.staff_id) : '') ?? '',
      text: r.analysis.translations.ru,
    }))

  let ai = null
  if (lines.length >= 3) {
    try {
      const raw = await getAi().generateJson(REPORT_SYSTEM, buildReportContents(lang, lines), REPORT_JSON_SCHEMA as unknown as Record<string, unknown>)
      ai = parseReportAi(raw, lang)
    } catch (e) {
      console.error(JSON.stringify({ event: 'report_failed', code: e instanceof Error ? e.message : 'unknown' }))
    }
    if (!ai) throw new HttpError(502, 'report_failed')
  }

  const problems = (ai?.problems ?? []).map((p) => {
    const s = stats.find((x) => x.category === p.category)
    return { ...p, count: s?.thisWeek ?? 0, prevCount: s?.prevWeek ?? 0, critical: s?.critical ?? 0 }
  })

  const report = {
    from: new Date(weekAgo).toISOString(),
    to: now.toISOString(),
    total,
    problems,
    dynamics: stats.map((s) => ({ category: s.category, thisWeek: s.thisWeek, prevWeek: s.prevWeek })),
    actions: ai?.actions ?? [],
  }
  const generatedAt = now.toISOString()

  const { error: saveError } = await db
    .from('weekly_reports')
    .upsert({ hospital_id: staff.hospitalId, lang, report, generated_by: staff.userId, generated_at: generatedAt })
  if (saveError) console.error(JSON.stringify({ event: 'report_save_failed', code: saveError.code ?? 'unknown' }))

  return json({ ...report, generatedAt })
})

export const GET = handle(async (req) => {
  const staff = await requireStaff(req, ['chief', 'director'])
  const parsed = Body.shape.lang.safeParse(new URL(req.url).searchParams.get('lang'))
  if (!parsed.success) throw new HttpError(400, 'bad_request')

  const { data } = await getDb()
    .from('weekly_reports')
    .select('report, generated_at')
    .eq('hospital_id', staff.hospitalId)
    .eq('lang', parsed.data)
    .maybeSingle()
  return json({ report: data ? { ...(data.report as object), generatedAt: data.generated_at } : null }, 200, { 'cache-control': 'no-store' })
})
