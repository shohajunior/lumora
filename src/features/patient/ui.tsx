import type { CSSProperties, ReactNode } from 'react'
import { ChevronLeft, Lock, Menu } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export const C = {
  ink: '#051F44',
  muted: '#3D4F6F',
  line: '#E3E8F0',
  green: '#FDCC0D',
  greenMid: '#051F44',
  greenLight: '#FFF4C4',
  honey: '#FDCC0D',
  honeyLight: '#FFF6D0',
  paper: '#FFFFFF',
  mist: '#F4F6FA',
  crit: '#D64541',
  white: '#FFFFFF',
}

export const GRADIENT = 'linear-gradient(180deg, #FFFFFF 0%, #FFF9E8 100%)'
export const SHADOW = '0 12px 40px rgba(5,31,68,0.08)'

const iconProps = { size: 22, strokeWidth: 1.75, 'aria-hidden': true } as const
export const icon = (color = C.ink, size = 22) => ({ ...iconProps, size, color })

export function Screen({ children, plain = false, style }: { children: ReactNode; plain?: boolean; style?: CSSProperties }) {
  return (
    <div style={{ minHeight: '100dvh', background: plain ? C.white : GRADIENT }}>
      <div
        className="page-in"
        style={{
          maxWidth: 480,
          minHeight: '100dvh',
          margin: '0 auto',
          boxSizing: 'border-box',
          padding: 16,
          fontFamily: "'Manrope', sans-serif",
          color: C.ink,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          lineHeight: 1.5,
          position: 'relative',
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  )
}

export const roundButton: CSSProperties = {
  width: 48,
  height: 48,
  flex: 'none',
  borderRadius: 999,
  border: `1px solid ${C.line}`,
  background: C.white,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  cursor: 'pointer',
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <img src="/logo-mark.png" alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'contain' }} />
      <span style={{ fontSize: 20, fontWeight: 800, color: C.ink }}>Sayro</span>
    </div>
  )
}

export function AppHeader({ onMenu, menuOpen = false }: { onMenu?: () => void; menuOpen?: boolean }) {
  const { t } = useTranslation()
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 48, flex: 'none' }}>
      <Logo />
      {onMenu && (
        <button type="button" aria-label={t('p.menu')} aria-expanded={menuOpen} onClick={onMenu} style={roundButton}>
          <Menu {...icon()} />
        </button>
      )}
    </div>
  )
}

export function BackHeader({ onBack, title, subtitle, anon = false }: { onBack: () => void; title: string; subtitle?: string; anon?: boolean }) {
  const { t } = useTranslation()
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 'none' }}>
      <button type="button" aria-label={t('p.back')} onClick={onBack} style={roundButton}>
        <ChevronLeft {...icon()} />
      </button>
      {subtitle !== undefined ? (
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 17, fontWeight: 600 }}>{title}</span>
          <span style={{ fontSize: 13, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subtitle}</span>
        </div>
      ) : (
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600, flex: 1 }}>{title}</h1>
      )}
      {anon && (
        <span
          style={{
            flex: 'none',
            height: 32,
            padding: '0 12px 0 10px',
            borderRadius: 999,
            background: C.greenLight,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <Lock size={14} strokeWidth={2} color={C.ink} aria-hidden />
          {t('p.anon')}
        </span>
      )}
    </div>
  )
}

export function Glass({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.92)',
        border: `1px solid ${C.line}`,
        borderRadius: 24,
        boxShadow: SHADOW,
        flex: 'none',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function AiBubble({ children, avatar }: { children: ReactNode; avatar?: ReactNode }) {
  return (
    <div className="bubble-in" style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
      {avatar}
      <div style={{ background: C.honeyLight, borderRadius: '20px 20px 20px 6px', padding: '12px 16px', fontSize: 17, lineHeight: 1.45, maxWidth: 300, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {children}
      </div>
    </div>
  )
}

export function PatientBubble({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="bubble-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
      <div style={{ background: C.greenLight, borderRadius: '20px 20px 6px 20px', padding: '12px 16px', fontSize: 17, lineHeight: 1.45, maxWidth: 300, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {children}
      </div>
      {footer}
    </div>
  )
}

export const chip: CSSProperties = {
  height: 48,
  padding: '0 18px',
  borderRadius: 999,
  background: C.white,
  border: `1px solid ${C.line}`,
  fontFamily: 'inherit',
  fontSize: 15,
  fontWeight: 600,
  color: C.ink,
  cursor: 'pointer',
}

export const primaryButton: CSSProperties = {
  height: 52,
  flex: 'none',
  borderRadius: 999,
  border: 'none',
  background: C.green,
  color: C.ink,
  fontFamily: 'inherit',
  fontSize: 17,
  fontWeight: 600,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
}

export const secondaryButton: CSSProperties = {
  ...primaryButton,
  border: `1px solid ${C.line}`,
  background: C.white,
  color: C.ink,
}

export const disabledButton: CSSProperties = {
  ...primaryButton,
  background: C.mist,
  color: C.muted,
  border: `1px solid ${C.line}`,
  cursor: 'not-allowed',
}

export function Sheet({ children, onClose, label }: { children: ReactNode; onClose: () => void; label: string }) {
  return (
    <div
      onClick={onClose}
      className="sheet-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(30,42,34,0.4)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: 'center',
        zIndex: 50,
      }}
    >
      <div
        role="dialog"
        className="sheet-panel"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 480,
          boxSizing: 'border-box',
          background: C.white,
          borderRadius: '24px 24px 0 0',
          boxShadow: '0 16px 48px rgba(30,42,34,0.12)',
          padding: '12px 16px calc(24px + env(safe-area-inset-bottom, 0px))',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          fontFamily: "'Manrope', sans-serif",
          color: C.ink,
          lineHeight: 1.5,
          maxHeight: '90dvh',
          overflowY: 'auto',
        }}
      >
        <span style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 999, background: C.line }} />
        {children}
      </div>
    </div>
  )
}

export function Typing() {
  return (
    <span aria-hidden="true" style={{ display: 'inline-flex', gap: 4, padding: '4px 0' }}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="typing-dot" style={{ width: 8, height: 8, borderRadius: 999, background: C.muted }} />
      ))}
    </span>
  )
}
