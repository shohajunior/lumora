export type Review = { rating: number; category: string; summary: string; day: string }
export type Summary = { praised: string[]; complaints: string[]; overall: string }
export type Place = {
  slug: string
  name: string
  city: string
  district: string
  rating: number
  count: number
  photo: string
  pro: boolean
  trust: number
  realityGap: number
  categories: Record<string, number>
  summary: Summary
  reviews: Review[]
}

export type Service = { name: string; price: string }
export type Card = { photoUrl: string; phone: string; bookingUrl: string; services: Service[] }
export type Profile = Card & { about: string; hours: string }

export type PlaceItem = Pick<Place, 'slug' | 'name' | 'city' | 'district' | 'rating' | 'count' | 'pro' | 'photo' | 'trust' | 'realityGap'> & { card: Card | null }
export type PlaceDetail = Pick<Place, 'rating' | 'count' | 'categories' | 'summary' | 'reviews' | 'pro' | 'photo' | 'trust' | 'realityGap'> & {
  hospital: Pick<Place, 'slug' | 'name' | 'city' | 'district'>
  profile: Profile | null
  targets: never[]
}

const matches = {
  categories: { pool: 1, room: 1, road: 1 },
  summary: {
    praised: ['Room matched the listing', 'Pool was actually open'],
    complaints: ['Parking fills late morning'],
    overall: 'Visitors this week say the place matches its photos. Demo data.',
  },
  reviews: [{ rating: 5, category: 'pool', summary: 'Pool open, room matched the photos.', day: '2026-12-12' }],
}

/** Demo rows for the Charvak region. Not real businesses. */
export const places: readonly Place[] = [
  { slug: 'charvak-lakeview', name: 'Charvak Lakeview Resort', city: 'Bostanliq', district: 'Charvak', rating: 4.4, count: 18, photo: '/places/charvak-lakeview.jpg', pro: false, trust: 86, realityGap: 12, ...matches },
  {
    slug: 'shoreline-house',
    name: 'Shoreline Family House',
    city: 'Bostanliq',
    district: 'Charvak',
    rating: 2.7,
    count: 11,
    photo: '/places/shoreline-house.jpg',
    pro: false,
    trust: 41,
    realityGap: 62,
    categories: { pool: 3, room: 2, photos: 2 },
    summary: {
      praised: ['Staff were polite about the closed pool'],
      complaints: ['Pool closed on Saturday', 'Room smaller than the ad'],
      overall: 'Reality Gap is wide: the Instagram pool is not what visitors found this week.',
    },
    reviews: [{ rating: 2, category: 'pool', summary: 'Pool reported closed by visitors on Sat 12 Dec.', day: '2026-12-12' }],
  },
  { slug: 'chimgan-pine', name: 'Chimgan Pine Lodge', city: 'Bostanliq', district: 'Chimgan', rating: 3.9, count: 9, photo: '/places/chimgan-pine.jpg', pro: false, trust: 74, realityGap: 18, ...matches },
  { slug: 'amirsoy-slope', name: 'Amirsoy Slope Stay', city: 'Bostanliq', district: 'Amirsoy', rating: 4.1, count: 14, photo: '/places/amirsoy-slope.jpg', pro: true, trust: 81, realityGap: 9, ...matches },
  { slug: 'beldersay-view', name: 'Beldersay View', city: 'Bostanliq', district: 'Beldersay', rating: 3.5, count: 7, photo: '/places/beldersay-view.jpg', pro: false, trust: 68, realityGap: 22, ...matches },
  { slug: 'bogustan-orchard', name: 'Bogustan Orchard House', city: 'Bostanliq', district: 'Bogustan', rating: 3.7, count: 8, photo: '/places/bogustan-orchard.jpg', pro: false, trust: 72, realityGap: 15, ...matches },
]

const bySlug = new Map(places.map((p) => [p.slug, p]))

const card = (p: Place): Card | null => (p.pro ? { photoUrl: p.photo, phone: '', bookingUrl: '', services: [] } : null)

export function listPlaces(): PlaceItem[] {
  return places.map((p) => ({ slug: p.slug, name: p.name, city: p.city, district: p.district, rating: p.rating, count: p.count, pro: p.pro, photo: p.photo, trust: p.trust, realityGap: p.realityGap, card: card(p) }))
}

export function getPlace(slug: string): PlaceDetail | null {
  const p = bySlug.get(slug)
  if (!p) return null
  const c = card(p)
  return {
    hospital: { slug: p.slug, name: p.name, city: p.city, district: p.district },
    rating: p.rating,
    count: p.count,
    categories: p.categories,
    summary: p.summary,
    reviews: p.reviews,
    pro: p.pro,
    photo: p.photo,
    trust: p.trust,
    realityGap: p.realityGap,
    profile: c && { ...c, about: '', hours: '' },
    targets: [],
  }
}
