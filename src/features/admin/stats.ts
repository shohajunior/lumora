export type StatRow = {
  id: string
  rating: number
  status: 'new' | 'in_progress' | 'resolved'
  staff_id: string | null
  place_id: string | null
  created_at: string
  counted: boolean
  quarantined: boolean
  quarantine_reason: string | null
  urgency: string
  category: string
  credibility: number
}

export type ReplyStat = { feedback_id: string; created_at: string }

export const STAT_COLUMNS =
  'id, rating, status, staff_id, place_id, created_at, counted, quarantined, quarantine_reason, urgency:analysis->>urgency, category:analysis->>category, credibility:analysis->>credibility'

const DAY = 86400_000

export const isRejected = (r: Pick<StatRow, 'quarantined' | 'quarantine_reason'>) => r.quarantined && r.quarantine_reason === 'rejected'
export const isRated = (r: Pick<StatRow, 'counted' | 'quarantined'>) => r.counted && !r.quarantined
export const isOpenCritical = (r: StatRow) => r.urgency === 'critical' && r.status !== 'resolved' && !r.quarantined

export function inWindow(rows: StatRow[], now: number, fromDays: number, toDays: number): StatRow[] {
  return rows.filter((r) => {
    const age = now - new Date(r.created_at).getTime()
    return age >= toDays * DAY && age < fromDays * DAY
  })
}

export function mean(rows: Array<{ rating: number }>): number | null {
  if (!rows.length) return null
  return Math.round((rows.reduce((s, r) => s + r.rating, 0) / rows.length) * 10) / 10
}

export type Overview = {
  total30: number
  totalPrev30: number
  avg: number | null
  avgPrev: number | null
  resolvedPct: number
  resolvedPrevPct: number
  split: { resolved: number; in_progress: number; new: number; rejected: number }
  openCritical: number
  openCriticalOld: number
  avgResponseHours: number | null
  days7: Array<{ date: Date; count: number }>
  days30: Array<{ date: Date; count: number; critical: number }>
  total7: number
}

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0)

export function overviewOf(rows: StatRow[], replies: ReplyStat[], now: number): Overview {
  const cur = inWindow(rows, now, 30, 0)
  const prev = inWindow(rows, now, 60, 30)
  const split = { resolved: 0, in_progress: 0, new: 0, rejected: 0 }
  for (const r of cur) {
    if (isRejected(r)) split.rejected += 1
    else if (r.quarantined) continue
    else split[r.status] += 1
  }
  const visible = split.resolved + split.in_progress + split.new + split.rejected
  const prevVisible = prev.filter((r) => !r.quarantined || isRejected(r))
  const prevResolved = prev.filter((r) => !r.quarantined && r.status === 'resolved').length

  const openCritical = rows.filter(isOpenCritical)
  const openCriticalOld = openCritical.filter((r) => now - new Date(r.created_at).getTime() > 12 * 3600_000).length

  const firstReply = new Map<string, number>()
  for (const rp of replies) {
    const t = new Date(rp.created_at).getTime()
    const seen = firstReply.get(rp.feedback_id)
    if (seen === undefined || t < seen) firstReply.set(rp.feedback_id, t)
  }
  const gaps = cur
    .map((r) => {
      const t = firstReply.get(r.id)
      return t === undefined ? null : Math.max(0, t - new Date(r.created_at).getTime())
    })
    .filter((g): g is number => g !== null)
  const avgResponseHours = gaps.length ? Math.round((gaps.reduce((s, g) => s + g, 0) / gaps.length / 3600_000) * 10) / 10 : null

  const startOfToday = new Date(now)
  startOfToday.setHours(0, 0, 0, 0)
  const dayStart = (back: number) => startOfToday.getTime() - back * DAY
  const days30 = Array.from({ length: 30 }, (_, i) => {
    const from = dayStart(29 - i)
    const inDay = rows.filter((r) => {
      const t = new Date(r.created_at).getTime()
      return t >= from && t < from + DAY && !r.quarantined
    })
    return { date: new Date(from), count: inDay.length, critical: inDay.filter((r) => r.urgency === 'critical').length }
  })
  const days7 = days30.slice(-7).map((d) => ({ date: d.date, count: d.count }))

  return {
    total30: cur.filter((r) => !r.quarantined).length,
    totalPrev30: prev.filter((r) => !r.quarantined).length,
    avg: mean(cur.filter(isRated)),
    avgPrev: mean(prev.filter(isRated)),
    resolvedPct: pct(split.resolved, visible),
    resolvedPrevPct: pct(prevResolved, prevVisible.length),
    split,
    openCritical: openCritical.length,
    openCriticalOld,
    avgResponseHours,
    days7,
    days30,
    total7: days7.reduce((s, d) => s + d.count, 0),
  }
}

export type DoctorStat = {
  staffId: string
  rating: number | null
  trend: number | null
  reviews: number
  complaints: number
  distribution: [number, number, number, number, number]
}

export const MIN_DOCTOR_REVIEWS = 5

export function doctorStatsOf(rows: StatRow[], staffId: string, now: number): DoctorStat {
  const mine = rows.filter((r) => r.staff_id === staffId && isRated(r))
  const cur = inWindow(mine, now, 30, 0)
  const prev = inWindow(mine, now, 60, 30)
  const enough = cur.length >= MIN_DOCTOR_REVIEWS
  const avg = enough ? mean(cur) : null
  const prevAvg = prev.length >= 3 ? mean(prev) : null
  const distribution: DoctorStat['distribution'] = [0, 0, 0, 0, 0]
  for (const r of cur) distribution[r.rating - 1] += 1
  return {
    staffId,
    rating: avg,
    trend: avg !== null && prevAvg !== null ? Math.round((avg - prevAvg) * 10) / 10 : null,
    reviews: cur.length,
    complaints: cur.filter((r) => r.rating <= 2).length,
    distribution,
  }
}

export type DeptStat = { id: string; avg: number | null; reviews: number; openCritical: number; topCategory: { category: string; count: number } | null }

export function deptStatsOf(rows: StatRow[], deptOf: (r: StatRow) => string | null, deptIds: string[], now: number): DeptStat[] {
  const cur = inWindow(rows, now, 30, 0).filter((r) => !r.quarantined)
  return deptIds.map((id) => {
    const mine = cur.filter((r) => deptOf(r) === id)
    const cats = new Map<string, number>()
    for (const r of mine.filter((x) => x.rating <= 3)) cats.set(r.category, (cats.get(r.category) ?? 0) + 1)
    const top = [...cats.entries()].sort((a, b) => b[1] - a[1])[0]
    return {
      id,
      avg: mean(mine.filter(isRated)),
      reviews: mine.length,
      openCritical: rows.filter((r) => isOpenCritical(r) && deptOf(r) === id).length,
      topCategory: top ? { category: top[0], count: top[1] } : null,
    }
  })
}

export function deptTone(d: DeptStat): 'critical' | 'negative' | 'neutral' | 'positive' {
  if (d.openCritical > 0) return 'critical'
  if (d.avg !== null && d.avg < 3.8) return 'negative'
  if (d.avg !== null && d.avg >= 4) return 'positive'
  return 'neutral'
}

export type Problem = { category: string; count: number; prevCount: number; departments: string[] }

export function topProblems(rows: StatRow[], deptOf: (r: StatRow) => string | null, now: number, limit = 3): Problem[] {
  const cur = inWindow(rows, now, 30, 0).filter((r) => !r.quarantined && r.rating <= 3)
  const prev = inWindow(rows, now, 60, 30).filter((r) => !r.quarantined && r.rating <= 3)
  const map = new Map<string, { count: number; deps: Map<string, number> }>()
  for (const r of cur) {
    const e = map.get(r.category) ?? { count: 0, deps: new Map() }
    e.count += 1
    const d = deptOf(r)
    if (d) e.deps.set(d, (e.deps.get(d) ?? 0) + 1)
    map.set(r.category, e)
  }
  return [...map.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, limit)
    .map(([category, e]) => ({
      category,
      count: e.count,
      prevCount: prev.filter((r) => r.category === category).length,
      departments: [...e.deps.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([d]) => d),
    }))
}

export type QuarantineGroup = { key: string; kind: 'burst' | 'single'; rows: StatLike[]; reason: string }
export type StatLike = { id: string; created_at: string; rating: number; quarantine_reason: string | null; place_id: string | null; staff_id: string | null; qr_id?: string }

export function groupQuarantine<T extends StatLike>(rows: T[]): Array<{ key: string; kind: 'burst' | 'single'; rows: T[]; reason: string }> {
  const groups = new Map<string, T[]>()
  const out: Array<{ key: string; kind: 'burst' | 'single'; rows: T[]; reason: string }> = []
  for (const r of rows) {
    if (r.quarantine_reason?.startsWith('burst')) {
      const where = r.staff_id ?? r.place_id ?? r.qr_id ?? 'x'
      const key = `${where}:${r.quarantine_reason}`
      groups.set(key, [...(groups.get(key) ?? []), r])
    } else {
      out.push({ key: r.id, kind: 'single', rows: [r], reason: r.quarantine_reason ?? '' })
    }
  }
  for (const [key, list] of groups) {
    out.unshift({ key, kind: 'burst', rows: [...list].sort((a, b) => a.created_at.localeCompare(b.created_at)), reason: list[0]?.quarantine_reason ?? '' })
  }
  return out
}
