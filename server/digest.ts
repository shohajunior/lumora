export type DigestRow = { staffId: string; rating: number; category: string }

export type DigestPayload = {
  total: number
  positive: number
  neutral: number
  negative: number
  topCategory: string | null
}

export function buildDigests(rows: DigestRow[]): Map<string, DigestPayload> {
  const byDoctor = new Map<string, DigestRow[]>()
  for (const r of rows) byDoctor.set(r.staffId, [...(byDoctor.get(r.staffId) ?? []), r])

  const out = new Map<string, DigestPayload>()
  for (const [staffId, list] of byDoctor) {
    const negative = list.filter((r) => r.rating <= 2)
    const positive = list.filter((r) => r.rating >= 4)
    const pool = negative.length > 0 ? negative : list
    const counts = new Map<string, number>()
    for (const r of pool) counts.set(r.category, (counts.get(r.category) ?? 0) + 1)
    const topCategory = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
    out.set(staffId, {
      total: list.length,
      positive: positive.length,
      neutral: list.length - positive.length - negative.length,
      negative: negative.length,
      topCategory,
    })
  }
  return out
}
