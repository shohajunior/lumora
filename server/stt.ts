import { transcribe } from './ai/gemini.js'
import type { Lang } from './ai/schema.js'
import { createVoiceLabStt, VoiceLabError } from './stt-voicelab.js'

export interface SttProvider {
  name: string
  transcribe(audio: Uint8Array, mimeType: string, lang: Lang): Promise<string>
}

export const geminiStt: SttProvider = { name: 'gemini', transcribe }

type Source = Record<string, string | undefined>
export type SttProviderName = 'voicelab' | 'gemini'

export function pickSttName(env: Source): SttProviderName {
  const chosen = env.STT_PROVIDER?.trim()
  if (chosen) {
    if (chosen === 'voicelab' || chosen === 'gemini') return chosen
    throw new Error(`Unknown STT_PROVIDER: ${chosen}`)
  }
  return env.VOICELAB_API_KEY ? 'voicelab' : 'gemini'
}

export function withFallback(primary: SttProvider, fallback: SttProvider): SttProvider {
  return {
    name: `${primary.name}>${fallback.name}`,
    async transcribe(audio, mimeType, lang) {
      try {
        return await primary.transcribe(audio, mimeType, lang)
      } catch (e) {
        const code = e instanceof VoiceLabError ? e.code : e instanceof Error ? e.name : 'unknown'
        console.error(JSON.stringify({ event: 'stt_fallback', from: primary.name, to: fallback.name, code }))
        return fallback.transcribe(audio, mimeType, lang)
      }
    },
  }
}

export function getStt(env: Source = process.env): SttProvider {
  if (pickSttName(env) === 'gemini') return geminiStt
  const apiKey = env.VOICELAB_API_KEY?.trim()
  if (!apiKey) throw new Error('Missing or invalid environment variables: VOICELAB_API_KEY')
  return withFallback(createVoiceLabStt({ apiKey, baseUrl: env.VOICELAB_BASE_URL?.trim() || undefined }), geminiStt)
}

export const MAX_AUDIO_BYTES = 2 * 1024 * 1024
const ALLOWED = new Set(['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg'])

export type AudioCheck = { ok: true; mime: string } | { ok: false; status: 400 | 413 | 415; code: string }

export function checkAudio(mimeType: string, size: number): AudioCheck {
  const mime = mimeType.split(';')[0]?.trim().toLowerCase() ?? ''
  if (!ALLOWED.has(mime)) return { ok: false, status: 415, code: 'audio_unsupported' }
  if (size <= 0) return { ok: false, status: 400, code: 'audio_empty' }
  if (size > MAX_AUDIO_BYTES) return { ok: false, status: 413, code: 'audio_too_large' }
  return { ok: true, mime }
}
