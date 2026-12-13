import { useCallback, useEffect, useRef, useState } from 'react'
import { MAX_VOICE_MS, MIN_VOICE_MS, pickRecorderMime, pushLevel, rmsLevel } from './voice'

export type RecorderState = 'idle' | 'recording' | 'denied' | 'unsupported'

export function useVoiceRecorder(onAutoStop?: (blob: Blob | null) => void) {
  const autoStop = useRef(onAutoStop)
  autoStop.current = onAutoStop
  const supported = typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
  const [state, setState] = useState<RecorderState>(supported ? 'idle' : 'unsupported')
  const [elapsedMs, setElapsedMs] = useState(0)
  const [levels, setLevels] = useState<number[]>([])
  const audio = useRef<AudioContext | null>(null)
  const meter = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const chunks = useRef<Blob[]>([])
  const startedAt = useRef(0)
  const tick = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const settle = useRef<((blob: Blob | null) => void) | null>(null)

  const release = useCallback(() => {
    clearInterval(tick.current)
    clearInterval(meter.current)
    void audio.current?.close().catch(() => undefined)
    audio.current = null
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    recorder.current = null
  }, [])

  const stop = useCallback((): Promise<Blob | null> => {
    const rec = recorder.current
    if (!rec || rec.state === 'inactive') return Promise.resolve(null)
    return new Promise((resolve) => {
      settle.current = resolve
      rec.stop()
    })
  }, [])

  const cancel = useCallback(() => {
    const rec = recorder.current
    settle.current = null
    chunks.current = []
    if (rec && rec.state !== 'inactive') rec.stop()
    release()
    setElapsedMs(0)
    setLevels([])
    setState('idle')
  }, [release])

  const start = useCallback(async () => {
    if (!supported) return setState('unsupported')
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch (e) {
      return setState(e instanceof DOMException && e.name === 'NotAllowedError' ? 'denied' : 'unsupported')
    }
    const mimeType = pickRecorderMime((t) => MediaRecorder.isTypeSupported(t))
    const rec = new MediaRecorder(stream.current, mimeType ? { mimeType } : undefined)
    chunks.current = []
    rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data)
    rec.onstop = () => {
      const duration = Date.now() - startedAt.current
      const blob = new Blob(chunks.current, { type: rec.mimeType || mimeType || 'audio/webm' })
      release()
      setState('idle')
      setElapsedMs(0)
      setLevels([])
      settle.current?.(duration < MIN_VOICE_MS || blob.size === 0 ? null : blob)
      settle.current = null
    }
    recorder.current = rec
    startedAt.current = Date.now()
    rec.start()
    setState('recording')
    setLevels([])
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (Ctx) {
        const ctx = new Ctx()
        void ctx.resume()
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 512
        ctx.createMediaStreamSource(stream.current).connect(analyser)
        const data = new Uint8Array(analyser.fftSize)
        audio.current = ctx
        meter.current = setInterval(() => {
          analyser.getByteTimeDomainData(data)
          setLevels((prev) => pushLevel(prev, rmsLevel(data)))
        }, 70)
      }
    } catch {
      audio.current = null
    }
    tick.current = setInterval(() => {
      const elapsed = Date.now() - startedAt.current
      setElapsedMs(elapsed)
      if (elapsed >= MAX_VOICE_MS) void stop().then((blob) => autoStop.current?.(blob))
    }, 200)
  }, [release, stop, supported])

  useEffect(() => () => cancel(), [cancel])

  return { state, elapsedMs, levels, start, stop, cancel }
}
