import type { FeedbackAnalysis, Lang } from './ai/schema.js'
import type { MyFeedbackItem } from './contracts.js'

export const EDIT_WINDOW_HOURS = 24

type EditableRow = { device_id_hash: string; status: string; created_at: string; deleted_at: string | null }

export function isEditable(row: EditableRow, deviceHash: string, now: Date): boolean {
  if (row.device_id_hash !== deviceHash || row.deleted_at || row.status !== 'new') return false
  return now.getTime() - new Date(row.created_at).getTime() < EDIT_WINDOW_HOURS * 3600_000
}

export function toMyFeedbackItem(
  row: EditableRow & { id: string; rating: number; analysis: FeedbackAnalysis },
  latestReply: string | null,
  lang: Lang,
  deviceHash: string,
  now: Date,
): MyFeedbackItem {
  return {
    id: row.id,
    createdAt: row.created_at,
    rating: row.rating,
    status: row.status as MyFeedbackItem['status'],
    summary: row.analysis.translations[lang],
    patientReply: row.analysis.patient_reply,
    hospitalReply: latestReply,
    editable: isEditable(row, deviceHash, now),
  }
}
