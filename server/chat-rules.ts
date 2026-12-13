import { z } from 'zod'
import type { ChatMessage } from './ai/prompts.js'
import { maskProfanity } from './text/profanity.js'
import { redactPii } from './text/pii.js'

const MessageSchema = z.object({
  role: z.enum(['patient', 'ai']),
  content: z.string().trim().min(1).max(1500),
})

export const ChatRequestSchema = z.object({
  rating: z.number().int().min(1).max(5),
  messages: z
    .array(MessageSchema)
    .min(1)
    .max(12)
    .refine((m) => m[m.length - 1]?.role === 'patient', 'last message must come from the patient'),
})

export type ChatRequest = z.infer<typeof ChatRequestSchema>

export const MAX_AI_QUESTIONS = 2
export const CONFIDENCE_THRESHOLD = 70
export const CONFIDENCE_PREFIX = /^\s*\[\[C:(\d{1,3})\]\]\s*/
const PARTIAL_PREFIX = /^\[\[C:\d{1,3}\]?$/

export type PrefixResult = { state: 'pending' } | { state: 'parsed'; confidence: number | null; rest: string }

export function parseConfidencePrefix(buffer: string): PrefixResult {
  const match = CONFIDENCE_PREFIX.exec(buffer)
  if (match) return { state: 'parsed', confidence: Math.min(100, Number(match[1])), rest: buffer.slice(match[0].length) }
  const trimmed = buffer.trimStart()
  if ('[[C:'.startsWith(trimmed) || PARTIAL_PREFIX.test(trimmed)) return { state: 'pending' }
  return { state: 'parsed', confidence: null, rest: buffer }
}

export const MAX_PATIENT_MESSAGES = 6

export function aiQuestionCount(messages: ChatMessage[]): number {
  return messages.filter((m) => m.role === 'ai').length
}

export function shouldForceReady(messages: ChatMessage[]): boolean {
  const patient = messages.filter((m) => m.role === 'patient').length
  return aiQuestionCount(messages) >= MAX_AI_QUESTIONS || patient >= MAX_PATIENT_MESSAGES
}

export function transcriptOf(messages: ChatMessage[]): string {
  return messages
    .filter((m) => m.role === 'patient')
    .map((m) => maskProfanity(redactPii(m.content).text).text)
    .join('\n')
}
