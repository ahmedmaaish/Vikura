import { cn } from '../../lib/cn'

export interface SegmentOption<T extends string> {
  value: T
  label: string
  /** Optional active colour override (CSS color), e.g. income/expense. */
  activeColor?: string
}

interface SegmentedProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: SegmentOption<T>[]
  size?: 'sm' | 'md'
  className?: string
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  size = 'md',
  className,
}: SegmentedProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex w-full items-center gap-1 rounded-xl border border-line bg-surface-2 p-1',
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'flex-1 rounded-lg font-medium transition-all duration-150 focus-ring',
              size === 'sm' ? 'h-8 px-2.5 text-sm' : 'h-10 px-3 text-sm',
              active ? 'text-white shadow-sm' : 'text-muted hover:text-text',
            )}
            style={active ? { backgroundColor: opt.activeColor ?? 'var(--brand)' } : undefined}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
