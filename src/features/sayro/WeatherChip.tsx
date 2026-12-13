import { useEffect, useState } from 'react'
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun, Thermometer, Wind } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { C } from '@/features/admin/ui'

/**
 * Current weather for a venue coordinate from Open-Meteo (free, no API key).
 * Docs: https://open-meteo.com/en/docs — we ask for the current block only.
 * If the request fails the chip disappears: the venue page must never depend on it.
 */

type Bucket = 'clear' | 'partly' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm'

type Weather = { temperature: number; apparent: number; wind: number; bucket: Bucket; at: string }

const bucketOf = (code: number): Bucket => {
  if (code === 0) return 'clear'
  if (code <= 2) return 'partly'
  if (code === 3) return 'cloudy'
  if (code === 45 || code === 48) return 'fog'
  if (code >= 51 && code <= 67) return 'rain'
  if (code >= 71 && code <= 77) return 'snow'
  if (code >= 80 && code <= 82) return 'rain'
  if (code >= 85 && code <= 86) return 'snow'
  if (code >= 95) return 'storm'
  return 'cloudy'
}

const icon: Record<Bucket, typeof Sun> = {
  clear: Sun,
  partly: CloudSun,
  cloudy: Cloud,
  fog: CloudFog,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
}

const cache = new Map<string, Weather>()

type OpenMeteo = {
  current?: { temperature_2m?: number; apparent_temperature?: number; weather_code?: number; wind_speed_10m?: number; time?: string }
}

export function useWeather(lat?: number, lng?: number) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [data, setData] = useState<Weather | null>(null)
  const key = typeof lat === 'number' && typeof lng === 'number' ? `${lat.toFixed(3)},${lng.toFixed(3)}` : ''

  useEffect(() => {
    if (!key) return
    const hit = cache.get(key)
    if (hit) {
      setData(hit)
      setStatus('ready')
      return
    }
    const ctrl = new AbortController()
    setStatus('loading')
    const url =
      'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${lat}&longitude=${lng}` +
      '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m' +
      '&timezone=Asia%2FTashkent&forecast_days=1'
    fetch(url, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: OpenMeteo) => {
        const c = d.current
        if (!c || typeof c.temperature_2m !== 'number' || typeof c.weather_code !== 'number') throw new Error('empty')
        const w: Weather = {
          temperature: c.temperature_2m,
          apparent: typeof c.apparent_temperature === 'number' ? c.apparent_temperature : c.temperature_2m,
          wind: typeof c.wind_speed_10m === 'number' ? c.wind_speed_10m : 0,
          bucket: bucketOf(c.weather_code),
          at: c.time ?? new Date().toISOString(),
        }
        cache.set(key, w)
        setData(w)
        setStatus('ready')
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setStatus('error')
      })
    return () => ctrl.abort()
  }, [key, lat, lng])

  return { status, data }
}

export function WeatherChip({ lat, lng }: { lat?: number; lng?: number }) {
  const { t } = useTranslation()
  const { status, data } = useWeather(lat, lng)

  if (!lat || !lng || status === 'error' || status === 'idle') return null

  if (status === 'loading' || !data) {
    return <span className="skeleton" style={{ display: 'inline-block', width: 168, height: 34, borderRadius: 999 }} aria-label={t('v.weather.loading')} />
  }

  const Icon = icon[data.bucket]
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        height: 34,
        padding: '0 12px',
        borderRadius: 999,
        background: C.white,
        border: `1px solid ${C.line}`,
        fontSize: 14,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        fontVariantNumeric: 'tabular-nums',
      }}
      title={t('v.weather.credit')}
    >
      <Icon size={16} strokeWidth={2} aria-hidden />
      {Math.round(data.temperature)}°C
      <span style={{ color: C.muted, fontWeight: 500 }}>{t(`v.weather.${data.bucket}`)}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: C.muted, fontWeight: 500 }}>
        <Wind size={13} strokeWidth={2} aria-hidden />
        {Math.round(data.wind)}
      </span>
    </span>
  )
}

/** Compact "now" line for places where the full chip does not fit. */
export function WeatherNow({ lat, lng }: { lat?: number; lng?: number }) {
  const { t } = useTranslation()
  const { status, data } = useWeather(lat, lng)
  if (!lat || !lng || status !== 'ready' || !data) return null
  return (
    <span style={{ fontSize: 13, color: C.muted, display: 'inline-flex', alignItems: 'center', gap: 6 }} title={t('v.weather.credit')}>
      <Thermometer size={14} strokeWidth={1.75} aria-hidden />
      {Math.round(data.temperature)}°C · {t(`v.weather.${data.bucket}`)}
    </span>
  )
}
