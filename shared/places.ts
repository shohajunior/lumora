export type Review = {
  rating: number
  category: string
  summary: string
  day: string
  author?: string
  verified?: boolean
  credibility?: number
  flag?: 'suspicious' | 'burst' | 'copied' | null
}
export type Summary = { praised: string[]; complaints: string[]; overall: string }

export type StatusKind = 'pool' | 'road' | 'water' | 'parking' | 'restaurant'
export type StatusState = 'open' | 'closed' | 'ok' | 'muddy' | 'clear' | 'full'
export type StatusChipData = { kind: StatusKind; state: StatusState; by: 'venue' | 'visitor'; at: string }

export type Crowd = { level: 'low' | 'medium' | 'high'; last3h: number; minutesAgo: number }

export type Photo = { url: string; alt: string; at?: string }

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

  /** Demo-only live layer. Every field below is seeded sample data. */
  area: string
  lat: number
  lng: number
  priceFrom: number
  priceTo: number
  amenities: string[]
  adPhotos: Photo[]
  visitorPhotos: Photo[]
  status: StatusChipData[]
  crowd: Crowd
  demo: true
}

export type Service = { name: string; price: string }
export type Card = { photoUrl: string; phone: string; bookingUrl: string; services: Service[] }
export type Profile = Card & { about: string; hours: string }

export type PlaceItem = Pick<
  Place,
  | 'slug'
  | 'name'
  | 'city'
  | 'district'
  | 'rating'
  | 'count'
  | 'pro'
  | 'photo'
  | 'trust'
  | 'realityGap'
  | 'area'
  | 'lat'
  | 'lng'
  | 'priceFrom'
  | 'priceTo'
  | 'amenities'
  | 'status'
  | 'crowd'
  | 'demo'
> & { card: Card | null }

export type PlaceDetail = Pick<
  Place,
  | 'rating'
  | 'count'
  | 'categories'
  | 'summary'
  | 'reviews'
  | 'pro'
  | 'photo'
  | 'trust'
  | 'realityGap'
  | 'area'
  | 'lat'
  | 'lng'
  | 'priceFrom'
  | 'priceTo'
  | 'amenities'
  | 'adPhotos'
  | 'visitorPhotos'
  | 'status'
  | 'crowd'
  | 'demo'
> & {
  hospital: Pick<Place, 'slug' | 'name' | 'city' | 'district'>
  profile: Profile | null
  targets: never[]
}

/** Free Unsplash photos (Unsplash License). Seeded as sample evidence, not real visitors. */
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`

const photos = {
  lakeMountain: unsplash('1476514525535-07fb3b4ae5f1'),
  lakeShore: unsplash('1439066615861-d1af74d74000'),
  lakeCalm: unsplash('1540541338287-41700207dee6'),
  lakeWide: unsplash('1501785888041-af3ef285b470'),
  lakeDusk: unsplash('1506905925346-21bda4d32df4'),
  room: unsplash('1571896349842-33c89424de2d'),
  roomWarm: unsplash('1522708323590-d24dbb6b0267'),
  roomLight: unsplash('1611892440504-42a792e24d32'),
  roomSimple: unsplash('1584132967334-10e028bd69f7'),
  roomGarden: unsplash('1520250497591-112f2f40a3f4'),
  house: unsplash('1600585154340-be6161a56a0c'),
  pool: unsplash('1544551763-46a013bb70d5'),
  poolOpen: unsplash('1571003123894-1f0594d2b5d9'),
  poolDeck: unsplash('1571902943202-507ec2618e8f'),
  poolStill: unsplash('1540518614846-7eded433c457'),
  poolResort: unsplash('1582719508461-905c673771fd'),
  restaurant: unsplash('1414235077428-338989a2e8c0'),
  food: unsplash('1555939594-58d7cb561ad1'),
  mountain: unsplash('1445019980597-93fa8acb246c'),
  mountainSnow: unsplash('1464822759023-fed622ff2c3b'),
  mountainPines: unsplash('1499793983690-e29da59ef1c2'),
  mountainNight: unsplash('1519681393784-d120267933ba'),
  forest: unsplash('1441974231531-c6227db76b6e'),
  travel: unsplash('1508672019048-805c876b67e2'),
  hotel: unsplash('1551882547-ff40c63fe5fa'),
  interior: unsplash('1502672260266-1c1ef2d93688'),
}

/** Photo timestamps for the "today" strip: 13 Dec 2026, Tashkent time. */
const today = (hhmm: string) => `2026-12-13T${hhmm}:00+05:00`

/**
 * Demo rows for the Tashkent region. Illustrative venues, not real businesses:
 * names, reviews, prices, crowd and status are seeded sample data.
 * Coordinates point at the real area so the weather chip works for the demo.
 */
export const places: readonly Place[] = [
  {
    slug: 'charvak-lakeview',
    name: 'Charvak Lakeview Resort',
    city: 'Bostanliq',
    district: 'Charvak',
    area: 'Charvak',
    lat: 41.6267,
    lng: 70.035,
    rating: 4.4,
    count: 18,
    photo: '/places/charvak-lakeview.jpg',
    pro: false,
    trust: 86,
    realityGap: 12,
    priceFrom: 850000,
    priceTo: 2400000,
    demo: true,
    amenities: ['pool', 'beach', 'wifi', 'parking', 'restaurant', 'breakfast', 'playground', 'sauna'],
    categories: { pool: 9, room: 8, road: 6, food: 5 },
    summary: {
      praised: ['Room matched the listing', 'Pool was actually open', 'Beach is a two-minute walk'],
      complaints: ['Parking fills late morning'],
      overall: 'Visitors this week say the place matches its photos. Demo data.',
    },
    status: [
      { kind: 'pool', state: 'open', by: 'visitor', at: today('10:20') },
      { kind: 'road', state: 'ok', by: 'visitor', at: today('10:22') },
      { kind: 'water', state: 'clear', by: 'visitor', at: today('10:24') },
      { kind: 'restaurant', state: 'open', by: 'venue', at: today('09:10') },
      { kind: 'parking', state: 'ok', by: 'venue', at: today('09:10') },
    ],
    crowd: { level: 'low', last3h: 6, minutesAgo: 12 },
    adPhotos: [
      { url: photos.lakeMountain, alt: 'Ad: lake and mountains at Charvak' },
      { url: photos.room, alt: 'Ad: double room with a lake view' },
      { url: photos.pool, alt: 'Ad: outdoor pool with water' },
    ],
    visitorPhotos: [
      { url: photos.lakeCalm, alt: 'Visitor photo: the shore today', at: today('10:18') },
      { url: photos.roomWarm, alt: 'Visitor photo: room as found today', at: today('10:26') },
      { url: photos.poolDeck, alt: 'Visitor photo: pool open today', at: today('10:31') },
    ],
    reviews: [
      { rating: 5, category: 'room', summary: 'Room matched the photos, warm even at night. Pool was open with water.', day: '2026-12-06', author: 'Nodira S.', verified: true, credibility: 94 },
      { rating: 4, category: 'food', summary: 'Breakfast is simple but fresh. Beach is clean in the morning.', day: '2026-11-29', author: 'Javohir T.', verified: true, credibility: 86 },
      { rating: 5, category: 'pool', summary: 'Photos honest: what we saw is what we booked.', day: '2026-12-12', author: 'Malika R.', verified: true, credibility: 91 },
      { rating: 3, category: 'facilities', summary: 'Wi-Fi is weak in the far cottages. Everything else fine.', day: '2026-11-22', author: 'Aziz K.', verified: true, credibility: 78 },
      { rating: 5, category: 'service', summary: 'Staff carried our bags and helped with a late check-out.', day: '2026-12-02', author: 'Feruza B.', verified: true, credibility: 88 },
      { rating: 5, category: 'pool', summary: 'Best place, perfect, recommend to everyone!', day: '2026-12-12', author: 'Doston A.', verified: false, credibility: 22, flag: 'copied' },
    ],
  },
  {
    slug: 'shoreline-house',
    name: 'Shoreline Family House',
    city: 'Bostanliq',
    district: 'Charvak',
    area: 'Charvak',
    lat: 41.5903,
    lng: 70.0189,
    rating: 2.7,
    count: 11,
    photo: '/places/shoreline-house.jpg',
    pro: false,
    trust: 41,
    realityGap: 62,
    priceFrom: 420000,
    priceTo: 780000,
    demo: true,
    amenities: ['wifi', 'parking', 'kitchen', 'bbq'],
    categories: { pool: 3, room: 2, photos: 2 },
    summary: {
      praised: ['Staff were polite about the closed pool'],
      complaints: ['Pool closed on Saturday', 'Room smaller than the ad'],
      overall: 'Reality Gap is wide: the Instagram pool is not what visitors found this week.',
    },
    status: [
      { kind: 'pool', state: 'closed', by: 'visitor', at: today('11:05') },
      { kind: 'road', state: 'ok', by: 'visitor', at: today('11:08') },
      { kind: 'water', state: 'clear', by: 'visitor', at: today('11:09') },
      { kind: 'parking', state: 'full', by: 'visitor', at: today('11:12') },
      { kind: 'restaurant', state: 'closed', by: 'visitor', at: today('11:15') },
    ],
    crowd: { level: 'medium', last3h: 18, minutesAgo: 25 },
    adPhotos: [
      { url: photos.poolOpen, alt: 'Ad: pool full of water' },
      { url: photos.room, alt: 'Ad: spacious family room' },
      { url: photos.lakeShore, alt: 'Ad: private shoreline' },
    ],
    visitorPhotos: [
      { url: photos.poolStill, alt: 'Visitor photo: pool without water today', at: today('11:04') },
      { url: photos.roomSimple, alt: 'Visitor photo: smaller room today', at: today('11:10') },
      { url: photos.forest, alt: 'Visitor photo: path to the shore today', at: today('11:14') },
    ],
    reviews: [
      { rating: 3, category: 'pool', summary: 'Pool was empty, kids were upset. The host said repair since Thursday.', day: '2026-12-07', author: 'Gulnora A.', verified: true, credibility: 84 },
      { rating: 2, category: 'room', summary: 'Ad shows a pool with water and a bigger room. Today neither is true.', day: '2026-12-12', author: 'Bekzod R.', verified: true, credibility: 88 },
      { rating: 5, category: 'pool', summary: 'Best place ever!!! Book now!!!', day: '2026-12-12', author: 'Guest 1', verified: false, credibility: 34, flag: 'burst' },
      { rating: 4, category: 'road', summary: 'Cottages are fine, the shore is a three-minute walk.', day: '2026-11-15', author: 'Timur S.', verified: true, credibility: 71 },
      { rating: 3, category: 'facilities', summary: 'Kitchen is okay, linen is old.', day: '2026-12-01', author: 'Kamola N.', verified: true, credibility: 80 },
      { rating: 5, category: 'service', summary: 'Perfect, perfect, perfect!', day: '2026-12-12', author: 'Guest 2', verified: false, credibility: 19, flag: 'suspicious' },
    ],
  },
  {
    slug: 'chimgan-pine',
    name: 'Chimgan Pine Lodge',
    city: 'Bostanliq',
    district: 'Chimgan',
    area: 'Chimgan',
    lat: 41.5619,
    lng: 70.0202,
    rating: 3.9,
    count: 9,
    photo: '/places/chimgan-pine.jpg',
    pro: false,
    trust: 74,
    realityGap: 18,
    priceFrom: 520000,
    priceTo: 1200000,
    demo: true,
    amenities: ['wifi', 'parking', 'restaurant', 'breakfast', 'sauna', 'mountain_view'],
    categories: { room: 7, road: 5, food: 4 },
    summary: {
      praised: ['Quiet at night', 'Fireplace works', 'Chairlift is a ten-minute drive'],
      complaints: ['Heating is weak in the corner rooms'],
      overall: 'Close to the photos. The road gets muddy after rain. Demo data.',
    },
    status: [
      { kind: 'pool', state: 'closed', by: 'venue', at: today('09:00') },
      { kind: 'road', state: 'muddy', by: 'visitor', at: today('09:40') },
      { kind: 'parking', state: 'ok', by: 'visitor', at: today('09:42') },
      { kind: 'restaurant', state: 'open', by: 'venue', at: today('09:00') },
    ],
    crowd: { level: 'low', last3h: 4, minutesAgo: 40 },
    adPhotos: [
      { url: photos.mountain, alt: 'Ad: lodge among the pines' },
      { url: photos.roomLight, alt: 'Ad: room with a mountain window' },
      { url: photos.restaurant, alt: 'Ad: dining room with a fireplace' },
    ],
    visitorPhotos: [
      { url: photos.mountainPines, alt: 'Visitor photo: pines and snow today', at: today('09:35') },
      { url: photos.roomWarm, alt: 'Visitor photo: room today', at: today('09:48') },
      { url: photos.food, alt: 'Visitor photo: breakfast today', at: today('09:52') },
    ],
    reviews: [
      { rating: 5, category: 'room', summary: 'Snow outside, fireplace inside, quiet. Exactly the photos.', day: '2026-12-05', author: 'Rustam B.', verified: true, credibility: 90 },
      { rating: 4, category: 'road', summary: 'Road was muddy after rain but a normal car made it.', day: '2026-11-28', author: 'Zilola M.', verified: true, credibility: 85 },
      { rating: 4, category: 'facilities', summary: 'Chairlift is ten minutes by car. Parking is free.', day: '2026-12-11', author: 'Otabek D.', verified: true, credibility: 82 },
      { rating: 5, category: 'food', summary: 'Breakfast is good, staff helped us rent sleds.', day: '2026-12-09', author: 'Nilufar S.', verified: true, credibility: 89 },
      { rating: 2, category: 'room', summary: 'Heating was weak at night, we asked twice.', day: '2026-11-20', author: 'Jamshid Q.', verified: true, credibility: 76 },
      { rating: 5, category: 'service', summary: 'Amazing!!! Must visit!!!', day: '2026-12-12', author: 'Guest 3', verified: false, credibility: 27, flag: 'burst' },
    ],
  },
  {
    slug: 'amirsoy-slope',
    name: 'Amirsoy Slope Stay',
    city: 'Bostanliq',
    district: 'Amirsoy',
    area: 'Amirsoy',
    lat: 41.4786,
    lng: 69.9527,
    rating: 4.1,
    count: 14,
    photo: '/places/amirsoy-slope.jpg',
    pro: true,
    trust: 81,
    realityGap: 9,
    priceFrom: 1100000,
    priceTo: 2800000,
    demo: true,
    amenities: ['pool', 'wifi', 'parking', 'restaurant', 'breakfast', 'sauna', 'playground', 'transfer'],
    categories: { room: 10, facilities: 8, food: 6, pool: 4 },
    summary: {
      praised: ['Ski-in access', 'Spotless rooms', 'Photos accurate'],
      complaints: ['Restaurant closes at 22:00'],
      overall: 'The closest match to its ads in the demo set. Demo data.',
    },
    status: [
      { kind: 'pool', state: 'open', by: 'visitor', at: today('08:50') },
      { kind: 'road', state: 'ok', by: 'venue', at: today('07:30') },
      { kind: 'water', state: 'clear', by: 'visitor', at: today('08:55') },
      { kind: 'restaurant', state: 'open', by: 'venue', at: today('07:30') },
      { kind: 'parking', state: 'ok', by: 'visitor', at: today('09:05') },
    ],
    crowd: { level: 'high', last3h: 42, minutesAgo: 8 },
    adPhotos: [
      { url: photos.mountainSnow, alt: 'Ad: slope right at the hotel' },
      { url: photos.roomGarden, alt: 'Ad: bright double room' },
      { url: photos.poolResort, alt: 'Ad: indoor pool and sauna' },
    ],
    visitorPhotos: [
      { url: photos.mountainNight, alt: 'Visitor photo: slope lit at night', at: today('08:42') },
      { url: photos.roomSimple, alt: 'Visitor photo: room today', at: today('08:58') },
      { url: photos.poolDeck, alt: 'Visitor photo: pool open today', at: today('09:02') },
    ],
    reviews: [
      { rating: 5, category: 'facilities', summary: 'Ski-in, spotless, photos are accurate.', day: '2026-12-10', author: 'Elena V.', verified: true, credibility: 95 },
      { rating: 5, category: 'pool', summary: 'Sauna and pool open, water clean.', day: '2026-12-08', author: 'Akmal N.', verified: true, credibility: 93 },
      { rating: 4, category: 'food', summary: 'Pricey but worth it. Breakfast is a buffet.', day: '2026-12-12', author: 'Sevara T.', verified: true, credibility: 88 },
      { rating: 5, category: 'service', summary: 'Kids club was working, staff speak Russian and English.', day: '2026-11-30', author: 'Bobur I.', verified: true, credibility: 90 },
      { rating: 4, category: 'food', summary: 'Restaurant closes at 22:00, plan dinner earlier.', day: '2026-12-02', author: 'Dilshod A.', verified: true, credibility: 84 },
      { rating: 5, category: 'room', summary: 'View from the window is unreal, everything clean.', day: '2026-12-11', author: 'Leyla K.', verified: true, credibility: 92 },
      { rating: 5, category: 'room', summary: 'Perfect stay, perfect service, perfect everything!', day: '2026-12-12', author: 'Guest 4', verified: false, credibility: 21, flag: 'copied' },
    ],
  },
  {
    slug: 'beldersay-view',
    name: 'Beldersay View',
    city: 'Bostanliq',
    district: 'Beldersay',
    area: 'Bostanliq',
    lat: 41.5167,
    lng: 70.0333,
    rating: 3.5,
    count: 7,
    photo: '/places/beldersay-view.jpg',
    pro: false,
    trust: 68,
    realityGap: 22,
    priceFrom: 600000,
    priceTo: 1400000,
    demo: true,
    amenities: ['wifi', 'parking', 'restaurant', 'breakfast', 'bbq', 'mountain_view'],
    categories: { room: 5, road: 4, food: 3 },
    summary: {
      praised: ['Panorama from the terrace', 'Quiet in the evening'],
      complaints: ['Rooms feel older than the photos', 'Parking is tight'],
      overall: 'Some differences: the view is real, the rooms are older. Demo data.',
    },
    status: [
      { kind: 'pool', state: 'open', by: 'venue', at: today('09:15') },
      { kind: 'road', state: 'ok', by: 'visitor', at: today('10:10') },
      { kind: 'parking', state: 'full', by: 'visitor', at: today('10:12') },
      { kind: 'water', state: 'muddy', by: 'visitor', at: today('10:15') },
      { kind: 'restaurant', state: 'open', by: 'venue', at: today('09:15') },
    ],
    crowd: { level: 'medium', last3h: 21, minutesAgo: 30 },
    adPhotos: [
      { url: photos.travel, alt: 'Ad: terrace with a panorama' },
      { url: photos.interior, alt: 'Ad: renovated room interior' },
      { url: photos.restaurant, alt: 'Ad: restaurant hall' },
    ],
    visitorPhotos: [
      { url: photos.mountain, alt: 'Visitor photo: terrace view today', at: today('10:05') },
      { url: photos.roomLight, alt: 'Visitor photo: room today', at: today('10:18') },
      { url: photos.food, alt: 'Visitor photo: lunch today', at: today('10:22') },
    ],
    reviews: [
      { rating: 4, category: 'room', summary: 'The view is real and quiet in the evening. The room is older than on the site.', day: '2026-12-04', author: 'Muhabbat K.', verified: true, credibility: 83 },
      { rating: 3, category: 'room', summary: 'Courtyard is smaller than in the photos.', day: '2026-12-12', author: 'Anvar S.', verified: true, credibility: 79 },
      { rating: 5, category: 'food', summary: 'Tea and plov were great.', day: '2026-11-25', author: 'Nilufar A.', verified: true, credibility: 81 },
      { rating: 2, category: 'facilities', summary: 'No hot water in the evening.', day: '2026-12-06', author: 'Sanjar T.', verified: true, credibility: 74 },
      { rating: 4, category: 'road', summary: 'Parking is tight, arrive before lunch.', day: '2026-11-18', author: 'Dilnoza Y.', verified: true, credibility: 77 },
      { rating: 5, category: 'service', summary: 'Great, great, great!', day: '2026-12-12', author: 'Guest 5', verified: false, credibility: 25, flag: 'burst' },
    ],
  },
  {
    slug: 'bogustan-orchard',
    name: 'Bogustan Orchard House',
    city: 'Bostanliq',
    district: 'Bogustan',
    area: 'Bostanliq',
    lat: 41.3381,
    lng: 69.8089,
    rating: 3.7,
    count: 8,
    photo: '/places/bogustan-orchard.jpg',
    pro: false,
    trust: 72,
    realityGap: 15,
    priceFrom: 300000,
    priceTo: 550000,
    demo: true,
    amenities: ['wifi', 'parking', 'kitchen', 'playground', 'bbq', 'breakfast'],
    categories: { room: 6, food: 4, facilities: 3 },
    summary: {
      praised: ['Simple, clean, cheap', 'Orchard and playground for kids'],
      complaints: ['Parking is tight in the evening'],
      overall: 'Good value, close to the photos. Demo data.',
    },
    status: [
      { kind: 'pool', state: 'closed', by: 'venue', at: today('08:30') },
      { kind: 'road', state: 'ok', by: 'venue', at: today('08:30') },
      { kind: 'restaurant', state: 'open', by: 'venue', at: today('08:30') },
      { kind: 'parking', state: 'ok', by: 'visitor', at: today('10:40') },
    ],
    crowd: { level: 'medium', last3h: 15, minutesAgo: 55 },
    adPhotos: [
      { url: photos.house, alt: 'Ad: guesthouse in the orchard' },
      { url: photos.interior, alt: 'Ad: family room' },
      { url: photos.poolResort, alt: 'Ad: pool in the garden' },
    ],
    visitorPhotos: [
      { url: photos.hotel, alt: 'Visitor photo: house today', at: today('10:35') },
      { url: photos.roomWarm, alt: 'Visitor photo: family room today', at: today('10:44') },
      { url: photos.poolStill, alt: 'Visitor photo: pool closed today', at: today('10:48') },
    ],
    reviews: [
      { rating: 4, category: 'room', summary: 'Simple, clean, cheap. Good for a family with kids.', day: '2026-12-04', author: 'Muhabbat K.', verified: true, credibility: 83 },
      { rating: 3, category: 'facilities', summary: 'The orchard is nice, parking is tight.', day: '2026-12-12', author: 'Anvar S.', verified: true, credibility: 79 },
      { rating: 5, category: 'food', summary: 'Breakfast with homemade jam, very kind hosts.', day: '2026-11-25', author: 'Nilufar A.', verified: true, credibility: 81 },
      { rating: 2, category: 'room', summary: 'Pool was closed and nobody warned us.', day: '2026-12-06', author: 'Sanjar T.', verified: true, credibility: 74 },
      { rating: 4, category: 'road', summary: 'Quiet place, ten minutes from the main road.', day: '2026-11-18', author: 'Dilnoza Y.', verified: true, credibility: 77 },
      { rating: 5, category: 'room', summary: 'Super, super, super!', day: '2026-12-12', author: 'Guest 6', verified: false, credibility: 25, flag: 'burst' },
    ],
  },
]

const bySlug = new Map(places.map((p) => [p.slug, p]))

const card = (p: Place): Card | null => (p.pro ? { photoUrl: p.photo, phone: '', bookingUrl: '', services: [] } : null)

export function listPlaces(): PlaceItem[] {
  return places.map((p) => ({
    slug: p.slug,
    name: p.name,
    city: p.city,
    district: p.district,
    rating: p.rating,
    count: p.count,
    pro: p.pro,
    photo: p.photo,
    trust: p.trust,
    realityGap: p.realityGap,
    area: p.area,
    lat: p.lat,
    lng: p.lng,
    priceFrom: p.priceFrom,
    priceTo: p.priceTo,
    amenities: p.amenities,
    status: p.status,
    crowd: p.crowd,
    demo: p.demo,
    card: card(p),
  }))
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
    area: p.area,
    lat: p.lat,
    lng: p.lng,
    priceFrom: p.priceFrom,
    priceTo: p.priceTo,
    amenities: p.amenities,
    adPhotos: p.adPhotos,
    visitorPhotos: p.visitorPhotos,
    status: p.status,
    crowd: p.crowd,
    demo: p.demo,
    profile: c && { ...c, about: '', hours: '' },
    targets: [],
  }
}

/** Areas offered by the demo, in the order they appear in PRODUCT.md. */
export const AREAS = ['Charvak', 'Chimgan', 'Amirsoy', 'Bostanliq'] as const
