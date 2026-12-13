import { C, FONT } from '@/features/admin/ui'

export function LogoLockup({ mark = 44 }: { mark?: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: C.ink, fontFamily: FONT, lineHeight: 1 }}>
      <img src="/logo-mark.png" alt="" style={{ height: mark, width: 'auto', display: 'block' }} />
      <span style={{ fontWeight: 800, fontSize: Math.round(mark * 0.62), letterSpacing: '-0.045em' }}>Sayro</span>
    </span>
  )
}
