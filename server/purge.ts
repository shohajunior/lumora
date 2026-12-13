export const DELETED_REVIEW_RETENTION_DAYS = 30
export const RATE_EVENT_RETENTION_DAYS = 2

const DAY = 86400_000

export function purgeCutoffs(now: Date): { reviews: string; rateEvents: string } {
  return {
    reviews: new Date(now.getTime() - DELETED_REVIEW_RETENTION_DAYS * DAY).toISOString(),
    rateEvents: new Date(now.getTime() - RATE_EVENT_RETENTION_DAYS * DAY).toISOString(),
  }
}
