export type Lang = 'uz' | 'ru' | 'en'

export type FeedbackAnalysis = {
  language: Lang | 'mixed'
  title: string
  title_translations?: Record<Lang, string>
  summary: string
  translations: Record<Lang, string>
  category: 'staff_attitude' | 'cleanliness' | 'waiting' | 'food' | 'amenities' | 'extra_charge' | 'service' | 'facilities' | 'other'
  sentiment: number
  urgency: 'low' | 'medium' | 'high' | 'critical'
  credibility: number
  credibility_reasons: string[]
  when_text: string | null
  recommended_action: string
  patient_reply: string
  is_spam: boolean
  profanity: boolean
}

export type ChatMessage = { role: 'patient' | 'ai'; content: string }

export type MyFeedbackItem = {
  id: string
  createdAt: string
  rating: number
  status: 'new' | 'in_progress' | 'resolved'
  summary: string
  patientReply: string
  hospitalReply: string | null
  editable: boolean
}

export type QrInfo = {
  qrId: string
  kind: 'place' | 'staff'
  hospital: { id: string; name: string }
  department: { name: string } | null
  place: { id: string; name: string } | null
  staff: { id: string; fullName: string; position: string } | null
}
