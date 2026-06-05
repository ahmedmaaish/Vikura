import { ArrowUp, ArrowDown } from 'lucide-react'
import type { CurrencyTotals } from '../lib/selectors'
import { formatMoney, pctChange, formatPct } from '../lib/format'
import { currencyOf } from '../lib/constants'
import { cn } from '../lib/cn'

interface Props {
  current: CurrencyTotals[]
  previous: Record<string, CurrencyTotals>
  showDelta: boolean
}

export function SummaryCards({ current, previous, showDelta }: Props) {
  if (current.length === 0) {
    return (
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Income" value="—" tone="income" />
        <StatTile label="Expense" value="—" tone="expense" />
        <StatTile label="Net" value="—" tone="neutral" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {current.map((t) => {
        const prev = previous[t.currency]
        const multi = current.length > 1
        return (
          <div key={t.currency}>
            {multi && (
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">
                {currencyOf(t.currency).name} ({t.currency})
              </p>
            )}
            <div className="grid grid-cols-3 gap-3">
              <StatTile
                label="Income"
                value={formatMoney(t.income, t.currency)}
                tone="income"
                delta={showDelta && prev ? pctChange(t.income, prev.income) : undefined}
                goodWhenUp
              />
              <StatTile
                label="Expense"
                value={formatMoney(t.expense, t.currency)}
                tone="expense"
                delta={showDelta && prev ? pctChange(t.expense, prev.expense) : undefined}
              />
              <StatTile
                label="Net"
                value={formatMoney(t.net, t.currency)}
                tone={t.net >= 0 ? 'income' : 'expense'}
                delta={showDelta && prev ? pctChange(t.net, prev.net) : undefined}
                goodWhenUp
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function StatTile({
  label,
  value,
  tone,
  delta,
  goodWhenUp = false,
}: {
  label: string
  value: string
  tone: 'income' | 'expense' | 'neutral'
  delta?: number | null
  goodWhenUp?: boolean
}) {
  const valueColor = tone === 'income' ? 'text-income' : tone === 'expense' ? 'text-expense' : 'text-text'

  let deltaEl = null
  if (delta !== undefined && delta !== null) {
    const up = delta > 0
    const good = up === goodWhenUp
    deltaEl = (
      <span className={cn('inline-flex items-center gap-0.5 text-xs font-medium', good ? 'text-income' : 'text-expense')}>
        {up ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
        {formatPct(Math.abs(delta))}
      </span>
    )
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-3.5 shadow-[var(--shadow-card)] sm:p-4">
      <p className="text-xs font-medium text-muted sm:text-sm">{label}</p>
      <p className={cn('tabular mt-1.5 text-lg font-semibold leading-tight sm:text-2xl', valueColor)}>{value}</p>
      {deltaEl && <div className="mt-1.5">{deltaEl}</div>}
    </div>
  )
}
