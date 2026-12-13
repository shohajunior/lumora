import type { FeedRow } from './feed'
import type { Directory } from './useDirectory'
import type { Profile } from './useStaff'
import type { StatRow } from './stats'
import type { StatsState } from './useStats'

const ago = (min: number) => new Date(Date.now() - min * 60000).toISOString()

function row(i: number, p: Partial<FeedRow> & { a: Partial<FeedRow['analysis']> }): FeedRow {
  return {
    id: `f${i}`,
    hospital_id: 'h',
    qr_id: 'q',
    place_id: 'p1',
    staff_id: null,
    rating: 2,
    language: 'uz',
    analysis_source: 'ai',
    status: 'new',
    counted: true,
    quarantined: false,
    quarantine_reason: null,
    created_at: ago(i * 37),
    updated_at: ago(i),
    deleted_at: null,
    published_at: null,
    ...p,
    analysis: {
      language: 'uz',
      title: 'Kelganda basseyn yopiq edi, xona rasmdagidan kichik',
      summary: 'Mehmon Charvakdagi eʼlonga ishonib kelgan.',
      translations: { uz: 'Eʼlonda basseyn ochiq, xona katta. Kelganda basseyn yopiq, xona kichikroq.', ru: 'В объявлении бассейн открыт и номер большой. По приезде бассейн закрыт, номер меньше.', en: 'The listing showed an open pool and a large room. On arrival the pool was closed and the room was smaller.' },
      category: 'staff_attitude',
      sentiment: -0.7,
      urgency: 'high',
      credibility: 86,
      credibility_reasons: ['Aniq vaqt', 'Aniq joy'],
      when_text: 'kecha 23:00 atrofida',
      recommended_action: 'Basseyn holatini bugungi chipga yozing. Xona suratlarini yangilang. Mehmonlarga 24 soat ichida javob bering.',
      patient_reply: 'Rahmat!',
      is_spam: false,
      profanity: false,
      ...p.a,
    },
  }
}

export const demoRows: FeedRow[] = [
  row(0, { a: {} }),
  row(1, { staff_id: 's1', place_id: null, a: { title: 'Instagramdagi plyaj haqiqatda yoʻq', urgency: 'medium', credibility: 74 } }),
  row(2, { status: 'in_progress', a: { title: 'Shanba kuni avtoturargoh toʻlib ketdi', category: 'waiting', urgency: 'low', credibility: 68 } }),
  row(3, { rating: 5, status: 'resolved', a: { title: 'Xona rasmlarga mos, basseyn ochiq', category: 'staff_attitude', sentiment: 0.8, urgency: 'low', credibility: 90 } }),
  row(4, { rating: 3, a: { title: 'Oshxona yopiq ekan, eʼlonda ochiq', category: 'food', sentiment: 0, urgency: 'low', credibility: 38, credibility_reasons: [] } }),
]

export const demoDir: Directory = {
  departments: new Map([
    ['d1', { id: 'd1', name: 'Basseyn' }],
    ['d2', { id: 'd2', name: 'Xonalar' }],
    ['d3', { id: 'd3', name: 'Qabulxona' }],
  ]),
  places: new Map([['p1', { id: 'p1', name: 'Ochiq basseyn', template: 'ward', department_id: 'd1' }]]),
  staff: new Map([
    ['s1', { id: 's1', full_name: 'Jasur Rahimov', position: 'Menejer', department_id: 'd1' }],
    ['s2', { id: 's2', full_name: 'Aziza Karimova', position: 'Xona xizmati', department_id: 'd2' }],
    ['s3', { id: 's3', full_name: 'Dilnoza Tursunova', position: 'Resepsiya', department_id: 'd3' }],
  ]),
  ratings: new Map(),
  alerts: [
    { id: 'al1', kind: 'negative_threshold_chief', staff_id: 's1', payload: { negative30d: 5 }, read_at: null, created_at: ago(60) },
    { id: 'al2', kind: 'negative_threshold_director', staff_id: 's1', payload: { negative30d: 15 }, read_at: null, created_at: ago(600) },
  ],
}

export const demoProfile: Profile = { role: 'chief', hospital_id: 'h', staff_id: null, hospital: { name: 'Charvak Lakeview Resort', city: 'Bostanliq', district: 'Charvak' } }

export function demoStats(): StatsState {
  const cats = ['staff_attitude', 'waiting', 'cleanliness', 'food', 'treatment', 'medicine']
  const people = ['s1', 's2', 's3', null, null]
  const rows: StatRow[] = Array.from({ length: 140 }, (_, i) => {
    const rating = ([5, 4, 4, 3, 2, 1, 5, 4, 2, 3] as const)[i % 10]!
    return {
      id: `st${i}`,
      rating,
      status: (['resolved', 'in_progress', 'new', 'resolved'] as const)[i % 4]!,
      staff_id: people[i % 5] ?? null,
      place_id: i % 5 >= 3 ? 'p1' : null,
      created_at: ago(i * 300 + (i % 7) * 30),
      counted: true,
      quarantined: i % 29 === 0,
      quarantine_reason: i % 29 === 0 ? 'burst_volume' : null,
      urgency: rating === 1 && i % 3 === 0 ? 'critical' : 'low',
      category: cats[i % cats.length]!,
      credibility: 60 + (i % 30),
    }
  })
  return { rows, replies: rows.slice(0, 30).map((r) => ({ feedback_id: r.id, created_at: new Date(new Date(r.created_at).getTime() + 3 * 3600_000).toISOString() })), ready: true }
}
