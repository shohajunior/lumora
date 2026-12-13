import { createHmac, timingSafeEqual } from 'node:crypto'
import { sha256Hex } from '../crypto.js'
import type { ChatMessage } from './prompts.js'
import type { FeedbackAnalysis } from './schema.js'

export type SignedPayload = {
  analysis: FeedbackAnalysis
  analysisSource: 'ai' | 'fallback'
  rating: number
  messagesHash: string
  qrId: string
  hospitalId: string
  placeId: string | null
  staffId: string | null
  deviceHash: string
  iat: number
}

export const SIGNATURE_TTL_SECONDS = 1800
const FUTURE_SKEW_SECONDS = 60

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`
  }
  return JSON.stringify(value)
}

export function hashMessages(messages: ChatMessage[]): string {
  return sha256Hex(canonical(messages.map((m) => ({ role: m.role, content: m.content }))))
}

const derivedKey = (secret: string) => createHmac('sha256', secret).update('analysis-sig-v1').digest()

export function signAnalysis(payload: SignedPayload, secret: string): string {
  return createHmac('sha256', derivedKey(secret)).update(canonical(payload)).digest('hex')
}

export const SIGNATURE_PATTERN = /^[0-9a-f]{64}$/

export function verifyAnalysis(payload: SignedPayload, signature: string, secret: string): boolean {
  if (!SIGNATURE_PATTERN.test(signature)) return false
  const expected = Buffer.from(signAnalysis(payload, secret), 'hex')
  const given = Buffer.from(signature, 'hex')
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export function isFresh(iat: number, nowSec: number): boolean {
  return iat <= nowSec + FUTURE_SKEW_SECONDS && nowSec - iat <= SIGNATURE_TTL_SECONDS
}
