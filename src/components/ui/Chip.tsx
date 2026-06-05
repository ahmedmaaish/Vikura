import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface ChipProps {
  children: ReactNode
  active?: boolean
  onClick?: () => void
  color?: string
  className?: string
  as?: 'button' | 'span'
}

export function Chip({ children, active, onClick, color, className, as = 'button' }: ChipProps) {
  const Comp = as
  return (
    <Comp
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
        onClick && 'focus-ring cursor-pointer',
        active
          ? 'border-transparent bg-brand text-brand-contrast'
          : 'border-line bg-surface-2 text-muted hover:text-text hover:border-line-strong',
        className,
      )}
    >
      {color && <span className="size-2 rounded-full" style={{ backgroundColor: color }} />}
      {children}
    </Comp>
  )
}

/** Small coloured pill used to label a company on a transaction. */
export function CompanyTag({ name, color }: { name: string; color: string }) {
  return (
    <span
      className="inline-flex max-w-full items-center gap-1.5 truncate rounded-md px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: `${color}1f`, color }}
    >
      <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <span className="truncate">{name}</span>
    </span>
  )
}
