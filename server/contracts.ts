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
