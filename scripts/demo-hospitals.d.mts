export type DemoHospital = {
  n: number
  slug: string
  name: string
  city: string
  district: string
  reviews: number
  mix: [number, number, number]
}

export type DemoFeedbackRow = {
  id: string
  hospital_id: string
  qr_id: string
  place_id: string
  staff_id: null
  rating: number
  language: string
  transcript: string
  analysis: Record<string, unknown>
  analysis_source: 'ai'
  status: 'new' | 'in_progress' | 'resolved'
  oath_accepted: true
  counted: true
  quarantined: false
  device_id_hash: string
  ip_hash: string
  created_at: string
  updated_at: string
  published_at: string | null
}

export type BuiltHospital = {
  hospital: { id: string; slug: string; name: string; city: string; district: string; is_public: true }
  department: { id: string; hospital_id: string; name: string }
  place: { id: string; department_id: string; name: string; template: string }
  qr: { id: string; token: string; kind: 'place'; place_id: string }
  feedback: DemoFeedbackRow[]
  messages: Array<{ id: string; feedback_id: string; role: 'patient'; content: string; position: number }>
}

export const DEMO_HOSPITALS: DemoHospital[]
export function makeRng(seed: number): () => number
export function buildHospital(h: DemoHospital, rand: () => number, uuid: () => string, now: number): BuiltHospital
