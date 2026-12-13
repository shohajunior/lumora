import { expect, test } from 'vitest'
import { checkAudio, getStt, pickSttName, withFallback, type SttProvider } from './stt'

test('VoiceLab is used when its key exists, otherwise Gemini; STT_PROVIDER wins', () => {
  expect(pickSttName({})).toBe('gemini')
  expect(pickSttName({ VOICELAB_API_KEY: 'vlk_x' })).toBe('voicelab')
  expect(pickSttName({ VOICELAB_API_KEY: 'vlk_x', STT_PROVIDER: 'gemini' })).toBe('gemini')
  expect(pickSttName({ STT_PROVIDER: 'voicelab' })).toBe('voicelab')
})

test('an unknown STT_PROVIDER is an error, not a silent default', () => {
  expect(() => pickSttName({ STT_PROVIDER: 'whisper' })).toThrow(/STT_PROVIDER/)
})

test('getStt wraps VoiceLab with Gemini as the fallback, and needs the key', () => {
  expect(getStt({}).name).toBe('gemini')
  expect(getStt({ VOICELAB_API_KEY: 'vlk_x' }).name).toBe('voicelab>gemini')
  expect(() => getStt({ STT_PROVIDER: 'voicelab' })).toThrow(/VOICELAB_API_KEY/)
})

const fake = (name: string, result: () => Promise<string>): SttProvider & { calls: number } => {
  const p = { name, calls: 0, transcribe: async () => (p.calls++, result()) }
  return p
}

test('withFallback switches to the fallback when the primary fails', async () => {
  const primary = fake('a', () => Promise.reject(new Error('down')))
  const fallback = fake('b', () => Promise.resolve('from fallback'))
  await expect(withFallback(primary, fallback).transcribe(new Uint8Array([1]), 'audio/webm', 'uz')).resolves.toBe('from fallback')
  expect(fallback.calls).toBe(1)
})

test('withFallback keeps an empty text from the primary: silence is a result', async () => {
  const primary = fake('a', () => Promise.resolve(''))
  const fallback = fake('b', () => Promise.resolve('should not be used'))
  await expect(withFallback(primary, fallback).transcribe(new Uint8Array([1]), 'audio/webm', 'uz')).resolves.toBe('')
  expect(fallback.calls).toBe(0)
})

test('accepts webm/ogg/mp4/mpeg and strips codec parameters', () => {
  expect(checkAudio('audio/webm;codecs=opus', 1000)).toEqual({ ok: true, mime: 'audio/webm' })
  expect(checkAudio('audio/ogg', 1000)).toEqual({ ok: true, mime: 'audio/ogg' })
  expect(checkAudio('audio/mp4', 1000)).toEqual({ ok: true, mime: 'audio/mp4' })
  expect(checkAudio('audio/mpeg', 1000)).toEqual({ ok: true, mime: 'audio/mpeg' })
})

test('rejects other types with 415 and oversize or empty audio with 413 / 400', () => {
  expect(checkAudio('video/mp4', 1000)).toEqual({ ok: false, status: 415, code: 'audio_unsupported' })
  expect(checkAudio('audio/webm', 2 * 1024 * 1024 + 1)).toEqual({ ok: false, status: 413, code: 'audio_too_large' })
  expect(checkAudio('audio/webm', 0)).toEqual({ ok: false, status: 400, code: 'audio_empty' })
})
