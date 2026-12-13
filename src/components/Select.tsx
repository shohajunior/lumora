import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { Check } from 'lucide-react'

export type SelectOption = { value: string; label: string; hint?: string; icon?: ReactNode }

type Props = {
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  label: string
  style?: CSSProperties
  align?: 'left' | 'right'
  menuMinWidth?: number
  fullWidth?: boolean
  block?: boolean
  children: (state: { open: boolean; selected: SelectOption | undefined }) => ReactNode
}

export function Select({ value, options, onChange, label, style, align = 'left', menuMinWidth = 0, fullWidth = false, block = false, children }: Props) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value))

  const close = useCallback((refocus: boolean) => {
    setOpen(false)
    if (refocus) button.current?.focus()
  }, [])

  const show = () => {
    setActive(selectedIndex)
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    list.current?.focus({ preventScroll: true })
  }, [open])

  useEffect(() => {
    if (!open) return
    list.current?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const pick = (index: number) => {
    const option = options[index]
    if (option) onChange(option.value)
    close(true)
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(options.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setActive(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setActive(options.length - 1)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      pick(active)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      close(true)
    } else if (e.key === 'Tab') {
      setOpen(false)
    } else if (e.key.length === 1) {
      const next = options.findIndex((o, i) => i > active && o.label.toLowerCase().startsWith(e.key.toLowerCase()))
      if (next >= 0) setActive(next)
    }
  }

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      show()
    }
  }

  return (
    <div ref={root} style={{ position: 'relative', display: fullWidth || block ? 'block' : 'inline-block', flex: block ? 'none' : fullWidth ? '1 1 180px' : 'none', width: block ? '100%' : undefined, minWidth: 0 }}>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={label}
        onClick={() => (open ? close(false) : show())}
        onKeyDown={onTriggerKey}
        className="sel-trigger"
        data-open={open}
        style={style}
      >
        {children({ open, selected: options[selectedIndex] })}
      </button>
      {open && (
        <ul
          ref={list}
          id={id}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onKey}
          className="sel-menu"
          style={{ [align === 'right' ? 'right' : 'left']: 0, minWidth: Math.max(menuMinWidth, 0) || '100%' }}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={o.value === value}
              data-active={i === active}
              className="sel-option"
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                {o.icon}
                <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.label}</span>
                  {o.hint && <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--a-muted)' }}>{o.hint}</span>}
                </span>
              </span>
              {o.value === value && <Check size={16} strokeWidth={2.25} aria-hidden style={{ flex: 'none', color: 'var(--a-green-mid)' }} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
