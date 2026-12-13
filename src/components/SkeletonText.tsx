import { Fragment, useMemo, type CSSProperties } from 'react'
import { revealParts } from '@/lib/reveal'

type Props = {
  text: string

  loading?: boolean

  lines?: number

  stagger?: number

  label: string

  highlights?: readonly string[]
  style?: CSSProperties
}

const BAR_WIDTHS = ['100%', '94%', '100%', '88%']
const barWidth = (i: number, n: number): string => (n > 1 && i === n - 1 ? '62%' : BAR_WIDTHS[i % BAR_WIDTHS.length]!)
const REVEAL_BUDGET_MS = 1100

export function SkeletonText({ text, loading = false, lines = 3, stagger = 30, label, highlights, style }: Props) {
  const { parts, words } = useMemo(() => revealParts(text, highlights), [text, highlights])
  const step = words > 0 ? Math.min(stagger, REVEAL_BUDGET_MS / words) : stagger

  return (
    <p
      className="sk-text"
      data-state={loading ? 'loading' : 'ready'}
      aria-busy={loading}
      style={{ margin: 0, fontSize: 17, lineHeight: 1.55, ...style, ['--sk-stagger' as string]: `${step}ms` }}
    >
      <span className="sk-bars" aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className="sk-bar" style={{ width: barWidth(i, lines) }} />
        ))}
      </span>
      <span className="sk-words" aria-hidden="true">
        {parts.map((p, i) =>
          p.kind === 'space' ? (
            <Fragment key={i}>{p.text}</Fragment>
          ) : p.kind === 'mark' ? (
            <mark key={i} className="sk-word sk-mark" style={{ ['--i' as string]: p.index }}>
              {p.text}
            </mark>
          ) : (
            <span key={i} className="sk-word" style={{ ['--i' as string]: p.index }}>
              {p.text}
            </span>
          ),
        )}
      </span>

      <span className="sr-only">{loading ? label : text}</span>
    </p>
  )
}
