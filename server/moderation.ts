export type QuarantineAction = 'restore' | 'reject'

/** What a decision writes to the review. `restored` and `rejected` are the reasons the rest of the app already understands. */
export function decisionPatch(action: QuarantineAction, userId: string, now = new Date()) {
  return {
    ...(action === 'restore'
      ? { quarantined: false, counted: true, quarantine_reason: 'restored' }
      : { quarantined: true, counted: false, quarantine_reason: 'rejected' }),
    quarantine_decided_by: userId,
    quarantine_decided_at: now.toISOString(),
  }
}

/** True when the error is Postgres or PostgREST complaining about the audit columns, i.e. the moderator migration is not applied yet. */
export function isMissingAuditColumn(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false
  return /quarantine_decided/.test(error.message ?? '') || error.code === '42703' || error.code === 'PGRST204'
}

/** The same decision without the audit columns, for a database that does not have them yet. */
export function withoutAudit<T extends Record<string, unknown>>(patch: T) {
  const { quarantine_decided_by: _by, quarantine_decided_at: _at, ...rest } = patch
  return rest
}
