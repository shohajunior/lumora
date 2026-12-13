import { useId } from 'react'
import type { Lang } from '@/i18n'

const UZ_STARS: Array<[number, number]> = [
  [7.4, 1.2], [8.6, 1.2], [9.8, 1.2],
  [6.8, 2.4], [8, 2.4], [9.2, 2.4], [10.4, 2.4],
  [6.2, 3.6], [7.4, 3.6], [8.6, 3.6], [9.8, 3.6], [11, 3.6],
]

function Uzbekistan() {
  return (
    <>
      <rect width="24" height="5.2" fill="#0099B5" />
      <rect y="5.2" width="24" height="0.5" fill="#CE1126" />
      <rect y="5.7" width="24" height="4.6" fill="#FFFFFF" />
      <rect y="10.3" width="24" height="0.5" fill="#CE1126" />
      <rect y="10.8" width="24" height="5.2" fill="#1EB53A" />
      <circle cx="4.4" cy="2.7" r="2" fill="#FFFFFF" />
      <circle cx="5.2" cy="2.7" r="1.7" fill="#0099B5" />
      {UZ_STARS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="0.32" fill="#FFFFFF" />
      ))}
    </>
  )
}

function Russia() {
  return (
    <>
      <rect width="24" height="5.34" fill="#FFFFFF" />
      <rect y="5.33" width="24" height="5.34" fill="#0039A6" />
      <rect y="10.66" width="24" height="5.34" fill="#D52B1E" />
    </>
  )
}

function UnitedKingdom({ uid }: { uid: string }) {
  const outer = `${uid}o`
  const cross = `${uid}c`
  return (
    <svg x="0" y="0" width="24" height="16" viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice">
      <clipPath id={outer}>
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id={cross}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath={`url(#${outer})`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${cross})`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  )
}

export function Flag({ lang, size = 22 }: { lang: Lang; size?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg
      width={size}
      height={Math.round((size * 2) / 3)}
      viewBox="0 0 24 16"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', flex: 'none', borderRadius: 3, outline: '1px solid rgba(0, 0, 0, 0.14)', outlineOffset: -1 }}
    >
      {lang === 'uz' ? <Uzbekistan /> : lang === 'ru' ? <Russia /> : <UnitedKingdom uid={uid} />}
    </svg>
  )
}
