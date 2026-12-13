import { z } from 'zod'
import type { StaffRole } from './staff-auth.js'
import { redactPii } from './text/pii.js'

export const ReplyBody = z.object({
  feedbackId: z.string().uuid(),
  text: z.string().trim().min(2).max(1000),
})

export type VisibleRow = {
  counted: boolean
  quarantined: boolean
  deleted_at: string | null
  analysis: { category?: string; urgency?: string } | null
}

export function isVisibleToDoctor(row: VisibleRow): boolean {
  return (
    row.counted &&
    !row.quarantined &&
    row.deleted_at === null &&
    row.analysis?.category !== 'informal_payment' &&
    row.analysis?.urgency !== 'critical'
  )
}

export type ReplyActor = { role: StaffRole; hospitalId: string; staffId: string | null }
export type ReplyTarget = VisibleRow & { hospital_id: string; staff_id: string | null }

export function mayReply(actor: ReplyActor, row: ReplyTarget): boolean {
  if (row.hospital_id !== actor.hospitalId || row.deleted_at !== null) return false
  if (actor.role !== 'doctor') return true
  return actor.staffId !== null && row.staff_id === actor.staffId && isVisibleToDoctor(row)
}

export const cleanReply = (text: string): string => redactPii(text.trim()).text
