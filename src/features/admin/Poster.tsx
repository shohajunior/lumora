import type { CSSProperties } from 'react'
import { ScanLine } from 'lucide-react'
import { POSTER_COPY, type PosterLang, type PosterTemplate } from './posters'

export const POSTER_W = 559
export const POSTER_H = 794

const P = { ink: '#051F44', muted: '#3D4F6F', green: '#051F44', line: '#E3E8F0', paper: '#FFFFFF' }

export type PosterPerson = { name: string; role: string }

type Props = {
  lang: PosterLang
  template: PosterTemplate

  place: string

  person?: PosterPerson | null

  qr: string | null

  link: string | null
}

export function Poster({ lang, template, place, person = null, qr, link }: Props) {
  const copy = POSTER_COPY[lang]
  const headline = template === 'positive' ? copy.thanks : `${copy.title1} ${copy.title2}`

  const question = template === 'general' || template === 'positive' ? null : copy.questions[template]
  const codeSize = person ? 208 : 240
  const shown = link?.replace(/^https?:\/\//, '') ?? null

  const step: CSSProperties = { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 10, borderTop: `2px solid ${P.ink}` }

  return (
    <div
      className="poster"
      style={{
        width: POSTER_W,
        height: POSTER_H,
        boxSizing: 'border-box',
        padding: '40px 48px 32px',
        overflow: 'hidden',
        background: P.paper,
        color: P.ink,
        fontFamily: "'Manrope', sans-serif",
        display: 'flex',
        flexDirection: 'column',
        lineHeight: 1.25,
      }}
    >
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flex: 'none' }}>
          <img src="/logo-mark.png" alt="" width={28} height={28} style={{ width: 28, height: 28, objectFit: 'contain' }} />
          <span style={{ fontSize: 19, fontWeight: 800, color: P.green, letterSpacing: '-0.01em' }}>Sayro</span>
        </span>
        <span style={{ fontSize: 14, fontWeight: 600, color: P.muted, textAlign: 'right', minWidth: 0 }}>{place}</span>
      </header>

      <h1 style={{ margin: '30px 0 0', fontSize: 41, fontWeight: 800, lineHeight: 1.04, letterSpacing: '-0.035em', textWrap: 'balance' }}>{headline}</h1>

      {question && <p style={{ margin: '12px 0 0', fontSize: 20, fontWeight: 600, lineHeight: 1.3 }}>{question}</p>}

      {person && (
        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.2 }}>{person.name}</span>
          <span style={{ fontSize: 15, color: P.muted }}>{person.role}</span>
        </div>
      )}

      <section style={{ marginTop: 28, border: `1px solid ${P.line}`, borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'left' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ flex: 'none', width: codeSize, height: codeSize, boxSizing: 'border-box', padding: 6, border: `1px solid ${P.line}`, borderRadius: 8, background: P.paper }}>
            {qr ? <img src={qr} alt="QR" style={{ width: '100%', height: '100%', imageRendering: 'pixelated', display: 'block' }} /> : <span className="skeleton sk-block" style={{ width: '100%', height: '100%' }} />}
          </div>
          <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ScanLine size={28} strokeWidth={2} color={P.green} aria-hidden />
            <span style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.25 }}>{copy.aim}</span>
          </div>
        </div>
        {shown && (
          <span style={{ paddingTop: 12, borderTop: `1px solid ${P.line}`, fontSize: 13, color: P.muted, lineHeight: 1.3, overflowWrap: 'anywhere' }}>
            {copy.orOpen} <b style={{ fontWeight: 700, color: P.ink }}>{shown}</b>
          </span>
        )}
      </section>

      <ol style={{ margin: '24px 0 0', padding: 0, listStyle: 'none', display: 'flex', gap: 14 }}>
        {copy.steps.map((s, i) => (
          <li key={s} style={step}>
            <span style={{ fontSize: 26, fontWeight: 800, lineHeight: 1, color: P.green, fontVariantNumeric: 'tabular-nums' }}>{i + 1}</span>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{s}</span>
          </li>
        ))}
      </ol>

    </div>
  )
}
