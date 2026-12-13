import type { FeedbackAnalysis } from '../../../server/ai/schema'

export type FeedRow = {
  id: string
  hospital_id: string
  qr_id: string
  place_id: string | null
  staff_id: string | null
  rating: number
  language: string
  analysis: FeedbackAnalysis
  analysis_source: 'ai' | 'fallback'
  status: 'new' | 'in_progress' | 'resolved'
  counted: boolean
  quarantined: boolean
  quarantine_reason: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
  published_at: string | null
  entry?: 'qr' | 'web'
}

export const FEED_COLUMNS =
  'id, hospital_id, qr_id, place_id, staff_id, rating, language, analysis, analysis_source, status, counted, quarantined, quarantine_reason, created_at, updated_at, deleted_at, published_at, entry'

export const FEED_LIMIT = 200

export type FeedChange = {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  new?: FeedRow
  old?: { id: string }
}

export function mergeFeed(list: FeedRow[], change: FeedChange): FeedRow[] {
  let next: FeedRow[]
  if (change.eventType === 'DELETE') {
    next = list.filter((r) => r.id !== change.old?.id)
  } else if (change.new) {
    const incoming = change.new
    const existing = list.find((r) => r.id === incoming.id)

    const merged = existing ? { ...existing, ...incoming } : incoming
    next = merged.deleted_at ? list.filter((r) => r.id !== incoming.id) : [merged, ...list.filter((r) => r.id !== incoming.id)]
  } else {
    next = list
  }
  return next.sort((x, y) => y.created_at.localeCompare(x.created_at)).slice(0, FEED_LIMIT)
}
