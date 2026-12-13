import { lazy, Suspense, useState } from 'react'
import assets from './nurse-bee-assets.json'

const MaskoPlayer = lazy(() => import('@masko/player/react').then((m) => ({ default: m.MaskoPlayer })))

export type NurseBeePose = 'salom' | 'tinglayapti' | 'tayyor' | 'uzr' | 'korsatmoqda' | 'avatar'
type ClipPose = Exclude<NurseBeePose, 'avatar'>

const DEFAULT_SIZE: Record<NurseBeePose, number> = {
  salom: 96,
  tinglayapti: 96,
  tayyor: 96,
  uzr: 96, 
  korsatmoqda: 120,
  avatar: 44,
}

type Props = {
  pose: NurseBeePose
  size?: number
  className?: string

  label?: string
}

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function NurseBee({ pose, size, className, label = '' }: Props) {
  const [failed, setFailed] = useState(false)
  const px = size ?? DEFAULT_SIZE[pose]
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const }

  if (pose === 'avatar') {
    return <img src={assets.still} alt={label} aria-hidden={label ? undefined : true} width={px} height={px} className={className} style={{ width: px, height: px, flexShrink: 0, objectFit: 'contain' }} />
  }

  const box = { width: px, height: px, flexShrink: 0 }

  if (failed) {
    return <img src={assets.still} alt={label} aria-hidden={label ? undefined : true} width={px} height={px} className={className} style={{ ...box, objectFit: 'contain' }} />
  }

  return (
    <div className={className} {...a11y} style={box}>
      <Suspense fallback={null}>
        <MaskoPlayer
          clip={assets.clips[pose as ClipPose]}
          autoPlay={!prefersReducedMotion()}

          sound={false}
          onError={() => setFailed(true)}
          style={{ width: px, height: px }}
        />
      </Suspense>
    </div>
  )
}

export default NurseBee
