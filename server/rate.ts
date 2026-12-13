import { getDb } from './db.js'

export type RateRule = { key: string; max: number; window_seconds: number }

export type RateResult = { allowed: true } | { allowed: false; key: string; retryAfterSeconds: number }

const DAY = 86400

export function feedbackRateRules(input: { qrId: string; deviceHash: string; ipHash: string }): RateRule[] {
  const { qrId, deviceHash, ipHash } = input
  return [
    { key: `dev:${deviceHash}:qr:${qrId}:day`, max: 2, window_seconds: DAY },
    { key: `dev:${deviceHash}:qr:${qrId}:gap`, max: 1, window_seconds: 600 },
    { key: `ip:${ipHash}:qr:${qrId}`, max: 200, window_seconds: DAY },
    { key: `ip:${ipHash}`, max: 500, window_seconds: DAY },
  ]
}

export async function checkRateLimits(rules: RateRule[], record: boolean): Promise<RateResult> {
  const { data, error } = await getDb().rpc('check_rate_limits', { p_rules: rules, p_record: record })
  if (error) throw new Error(`check_rate_limits failed: ${error.code ?? error.message}`)
  if (data?.allowed === false) {
    return { allowed: false, key: String(data.key), retryAfterSeconds: Number(data.retry_after_seconds) }
  }
  return { allowed: true }
}

const AI_LIMITS = {
  chat: { device: 40, ip: 1500 },
  preview: { device: 20, ip: 500 },
  stt: { device: 20, ip: 500 },
} as const

export function aiRateRules(kind: keyof typeof AI_LIMITS, deviceHash: string, ipHash: string): RateRule[] {
  const limits = AI_LIMITS[kind]
  return [
    { key: `${kind}:dev:${deviceHash}`, max: limits.device, window_seconds: 3600 },
    { key: `${kind}:ip:${ipHash}`, max: limits.ip, window_seconds: 3600 },
  ]
}

export function sessionRateRules(ipHash: string): RateRule[] {
  return [{ key: `sess:ip:${ipHash}`, max: 600, window_seconds: 3600 }]
}

export function submitRateRules(input: {
  signature: string
  qrId: string
  deviceHash: string
  ipHash: string
  replacesId: string | null
}): RateRule[] {
  const { signature, qrId, deviceHash, ipHash, replacesId } = input
  const all = feedbackRateRules({ qrId, deviceHash, ipHash })

  const used: RateRule = { key: `used:${signature}`, max: 1, window_seconds: 7200 }
  if (!replacesId) return [used, ...all]
  return [used, { key: `replace:${replacesId}`, max: 1, window_seconds: 86400 }, ...all.filter((r) => r.key.startsWith('ip:'))]
}
