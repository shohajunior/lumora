type Props = { width?: number; height?: number; className?: string }

export function LogoSlot({ width = 120, height = 32, className = '' }: Props) {
  return (
    <div
      role="img"
      aria-label="Sayro"
      style={{ width, height }}
      className={`grid place-items-center rounded-md border border-dashed border-muted text-[11px] font-extrabold tracking-widest text-muted ${className}`}
    >
      LOGO
    </div>
  )
}
