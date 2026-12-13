export const MIN_PUBLIC_REVIEWS = 3

export function aggregatePublic(rows: Array<{ rating: number; category: string }>): {
  rating: number | null
  count: number
  categories: Record<string, number>
} {
  const categories: Record<string, number> = {}
  let sum = 0
  for (const r of rows) {
    sum += r.rating
    categories[r.category] = (categories[r.category] ?? 0) + 1
  }
  const rating = rows.length >= MIN_PUBLIC_REVIEWS ? Math.round((sum / rows.length) * 10) / 10 : null
  return { rating, count: rows.length, categories }
}
