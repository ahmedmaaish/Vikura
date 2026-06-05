import { useMemo } from 'react'
import { TrendingUp, TrendingDown, Flame } from 'lucide-react'
import { useDataStore } from '../stores/data'
import { useUiStore } from '../stores/ui'
import { getRange, getPreviousRange } from '../lib/dates'
import { notDeleted, byCompany, byRange, totalsByCurrency, orderedCurrencies, byCategory } from '../lib/selectors'
import { compactMoney, pctChange } from '../lib/format'

/**
 * A small always-on highlight strip. The full trend/anomaly engine lives on the
 * Reports page; this surfaces the one or two things worth a glance.
 */
export function InsightsStrip() {
  const transactions = useDataStore((s) => s.transactions)
  const { period, companyId } = useUiStore()

  const insights = useMemo(() => {
    if (period === 'all') return []
    const live = byCompany(notDeleted(transactions), companyId)
    const range = getRange(period)
    const prevRange = getPreviousRange(period)
    const cur = byRange(live, range)
    if (cur.length === 0) return []

    const totals = orderedCurrencies(totalsByCurrency(cur))
    const primary = totals[0]
    if (!primary) return []
    const out: { icon: typeof TrendingUp; tone: 'up' | 'down' | 'flame'; text: string }[] = []

    // Expense trend vs previous comparable period.
    if (prevRange) {
      const prev = totalsByCurrency(byRange(live, prevRange))[primary.currency]
      if (prev && prev.expense > 0) {
        const delta = pctChange(primary.expense, prev.expense)
        if (delta !== null && Math.abs(delta) >= 5) {
          out.push({
            icon: delta > 0 ? TrendingUp : TrendingDown,
            tone: delta > 0 ? 'up' : 'down',
            text: `Spending ${delta > 0 ? 'up' : 'down'} ${Math.abs(Math.round(delta))}% vs last ${period}`,
          })
        }
      }
    }

    // Biggest expense category.
    const cats = byCategory(cur, 'expense', primary.currency)
    if (cats[0] && cats[0].amount > 0) {
      out.push({
        icon: Flame,
        tone: 'flame',
        text: `Top outflow: ${cats[0].category} · ${compactMoney(cats[0].amount, primary.currency)}`,
      })
    }

    return out.slice(0, 2)
  }, [transactions, period, companyId])

  if (insights.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2">
      {insights.map((ins, i) => {
        const color = ins.tone === 'up' ? 'text-expense' : ins.tone === 'down' ? 'text-income' : 'text-warning'
        return (
          <div
            key={i}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-text shadow-[var(--shadow-card)]"
          >
            <ins.icon size={16} className={color} />
            <span>{ins.text}</span>
          </div>
        )
      })}
    </div>
  )
}
