export type SortKey = 'recommended' | 'rating' | 'reviews' | 'name'
export const SORT_KEYS: SortKey[] = ['recommended', 'rating', 'reviews', 'name']

type Sortable = { name: string; rating: number | null; count: number; pro?: boolean }

const byRating = (a: Sortable, b: Sortable) => (b.rating ?? 0) - (a.rating ?? 0) || b.count - a.count

const SORTERS: Record<SortKey, (a: Sortable, b: Sortable) => number> = {

  recommended: (a, b) => Number(b.pro ?? false) - Number(a.pro ?? false) || byRating(a, b),
  rating: byRating,
  reviews: (a, b) => b.count - a.count || (b.rating ?? 0) - (a.rating ?? 0),
  name: (a, b) => a.name.localeCompare(b.name),
}

export const sortHospitals = <T extends Sortable>(list: readonly T[], key: SortKey): T[] => [...list].sort(SORTERS[key])

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
