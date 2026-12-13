import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { POSTER_COPY, type PosterLang } from '@/features/admin/posters'
import { C } from '@/features/admin/ui'
import { WINDOW_SECONDS, demoCode, secondsLeft, windowOf } from '@/lib/liveQr'

const PAPER = '#E8E7DF' 

export function LiveQrPlate() {
  const { t, i18n } = useTranslation()
  const copy = POSTER_COPY[(i18n.language as PosterLang) in POSTER_COPY ? (i18n.language as PosterLang) : 'uz']
  const root = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const [src, setSrc] = useState<string | null>(null)
  const win = windowOf(now)
  const left = secondsLeft(now)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [visible])

  useEffect(() => {
    if (!visible) return
    let active = true
    const url = `${window.location.origin}/?k=${demoCode(win)}#live-qr`
    void import('qrcode').then(({ default: QR }) =>
      QR.toDataURL(url, { margin: 0, width: 480, errorCorrectionLevel: 'M', color: { dark: '#051F44', light: '#00000000' } }).then((d) => active && setSrc(d)),
    )
    return () => {
      active = false
    }
  }, [win, visible])

  return (
    <figure ref={root} role="img" aria-label={t('w.live.alt')} style={{ margin: 0, width: '100%', maxWidth: 336, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        style={{
          aspectRatio: '210 / 297',
          boxSizing: 'border-box',
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          background: C.white,
          border: `1px solid ${C.line}`,
          borderRadius: 14,
          boxShadow: '0 1px 2px rgba(30,42,34,0.08), 0 10px 24px rgba(30,42,34,0.1)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <img src="/logo-mark.png" alt="" width={22} height={22} style={{ width: 22, height: 22, objectFit: 'contain' }} />
          <span style={{ fontSize: 15, fontWeight: 800, color: C.ink }}>Sayro</span>
        </span>
        <span style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.06, letterSpacing: '-0.035em', textWrap: 'balance' }}>
          {copy.title1} {copy.title2}
        </span>

        <div style={{ flex: 1 }} />

        <div style={{ padding: 9, borderRadius: 12, background: C.ink }}>
          <div style={{ borderRadius: 5, background: PAPER, padding: '16px 16px 12px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ aspectRatio: '1 / 1', width: '100%', display: 'flex' }}>
              {src ? (
                <img key={win} className="fade-in" src={src} alt="" style={{ width: '100%', height: '100%', imageRendering: 'pixelated', display: 'block' }} />
              ) : (
                <span className="skeleton" style={{ flex: 1, borderRadius: 4 }} />
              )}
            </div>
            <span aria-hidden="true" style={{ height: 3, borderRadius: 2, background: 'rgba(30,42,34,0.14)', overflow: 'hidden' }}>
              <span className="live-qr-bar" style={{ display: 'block', height: '100%', width: `${(left / WINDOW_SECONDS) * 100}%`, background: C.ink }} />
            </span>
          </div>
        </div>
      </div>
      <figcaption style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', fontSize: 14, color: C.muted }}>
        <span>{t('w.live.caption')}</span>
        <span aria-live="off" style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: C.ink }}>
          {t('w.live.left', { n: left })}
        </span>
      </figcaption>
    </figure>
  )
}
