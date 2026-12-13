import type { ChatMessage } from './ai/prompts.js'
import type { FeedbackAnalysis } from './ai/schema.js'
import { transcriptOf } from './chat-rules.js'
import type { Session } from './session.js'

export type FeedbackInsert = {
  hospital_id: string
  qr_id: string
  place_id: string | null
  staff_id: string | null
  rating: number
  language: string
  transcript: string
  analysis: FeedbackAnalysis
  analysis_source: 'ai' | 'fallback'
  oath_accepted: true
  counted: boolean
  quarantined: false
  device_id_hash: string
  ip_hash: string
  published_at: string
  entry: 'qr' | 'web'
}

export const MIN_COUNTED_CREDIBILITY = 60
export const PUBLISH_DELAY_MS = 24 * 3600_000

export function buildFeedbackRow(input: {
  session: Session
  rating: number
  messages: ChatMessage[]
  analysis: FeedbackAnalysis
  analysisSource: 'ai' | 'fallback'
  ipHash: string
}): FeedbackInsert {
  const { session, analysis } = input
  return {
    hospital_id: session.hospitalId,
    qr_id: session.qrId,
    place_id: session.placeId,
    staff_id: session.staffId,
    rating: input.rating,
    language: analysis.language === 'mixed' ? session.lang : analysis.language,
    transcript: transcriptOf(input.messages),
    analysis,
    analysis_source: input.analysisSource,
    oath_accepted: true,

    counted: analysis.credibility >= MIN_COUNTED_CREDIBILITY && !analysis.is_spam && session.entry !== 'web',
    quarantined: false,
    device_id_hash: session.deviceHash,
    ip_hash: input.ipHash,
    published_at: new Date(Date.now() + PUBLISH_DELAY_MS).toISOString(),
    entry: session.entry === 'web' ? 'web' : 'qr',
  }
}
