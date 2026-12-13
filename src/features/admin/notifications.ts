import type { FeedRow } from './feed'
import type { Alert } from './useDirectory'

const DAY = 86400_000
export const MAX_CRITICAL_SHOWN = 5

export function notificationCount(rows: Array<Pick<FeedRow, 'quarantined' | 'quarantine_reason' | 'status' | 'created_at'> & { critical: boolean }>, alerts: Array<Pick<Alert, 'read_at'>>, now: number): number {
  const unreadAlerts = alerts.filter((a) => !a.read_at).length
  const critical = Math.min(
    MAX_CRITICAL_SHOWN,
    rows.filter((r) => !r.quarantined && r.critical && r.status === 'new' && now - new Date(r.created_at).getTime() < DAY).length,
  )
  const quarantine = rows.some((r) => r.quarantined && r.quarantine_reason !== 'rejected') ? 1 : 0
  return unreadAlerts + critical + quarantine
}
