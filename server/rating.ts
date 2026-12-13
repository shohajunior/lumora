export const MIN_RATED = 5
const NEGATIVE_MAX_RATING = 2
const HALF_LIFE_DAYS = 90
const DAY_MS = 24 * 3600_000

type RatedRow = { rating: number; credibility: number; createdAt: Date }

export function computeRating(rows: RatedRow[], now: Date): { rating: number | null; countedTotal: number } {
  const countedTotal = rows.length
  if (countedTotal < MIN_RATED) return { rating: null, countedTotal }
  let weighted = 0
  let weights = 0
  for (const r of rows) {
    const ageDays = Math.max(0, (now.getTime() - r.createdAt.getTime()) / DAY_MS)
    const w = (r.credibility / 100) * 0.5 ** (ageDays / HALF_LIFE_DAYS)
    weighted += r.rating * w
    weights += w
  }
  if (weights === 0) return { rating: null, countedTotal }
  return { rating: Math.round((weighted / weights) * 10) / 10, countedTotal }
}

export function countNegative30d(rows: Array<{ rating: number; createdAt: Date }>, now: Date): number {
  const since = now.getTime() - 30 * DAY_MS
  return rows.filter((r) => r.rating <= NEGATIVE_MAX_RATING && r.createdAt.getTime() >= since).length
}

export type AlertKind = 'negative_threshold_chief' | 'negative_threshold_director'

export function escalationsDue(input: {
  negative30d: number
  chiefThreshold: number
  directorThreshold: number
  recentKinds: ReadonlySet<AlertKind>
}): Array<{ toRole: 'chief' | 'director'; kind: AlertKind }> {
  const due: Array<{ toRole: 'chief' | 'director'; kind: AlertKind }> = []
  if (input.negative30d >= input.chiefThreshold && !input.recentKinds.has('negative_threshold_chief')) {
    due.push({ toRole: 'chief', kind: 'negative_threshold_chief' })
  }
  if (input.negative30d >= input.directorThreshold && !input.recentKinds.has('negative_threshold_director')) {
    due.push({ toRole: 'director', kind: 'negative_threshold_director' })
  }
  return due
}
