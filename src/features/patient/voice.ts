export const MAX_VOICE_MS = 35_000
export const MIN_VOICE_MS = 500

const PREFERRED_MIMES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']

export function pickRecorderMime(isSupported: (type: string) => boolean): string | undefined {
  return PREFERRED_MIMES.find(isSupported)
}

export function formatTimer(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export const WAVE_BARS = 30

export function rmsLevel(samples: ArrayLike<number>): number {
  if (samples.length === 0) return 0
  let sum = 0
  for (let i = 0; i < samples.length; i++) {
    const v = (samples[i]! - 128) / 128
    sum += v * v
  }
  const rms = Math.sqrt(sum / samples.length)
  return Math.min(1, Math.sqrt(rms) * 1.6)
}

export function pushLevel(levels: number[], level: number, size = WAVE_BARS): number[] {
  const next = [...levels, level]
  return next.length > size ? next.slice(next.length - size) : next
}
