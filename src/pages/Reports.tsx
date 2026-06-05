import { useMemo } from 'react'
import { useDataStore } from '../stores/data'
import { useUiStore } from '../stores/ui'
import { CompanySwitcher } from '../components/CompanySwitcher'
import { Segmented } from '../components/ui/Segmented'
import { Card } from '../components/ui/Card'
import { SummaryCards } from '../components/SummaryCards'
import { PERIOD_OPTIONS } from '../lib/constants'
import { getRange, getPreviousRange } from '../lib/dates'
import {
  notDeleted,
  byCompany,
  byRange,
  totalsByCurrency,
  orderedCurrencies,
  byCategory,
} from '../lib/selectors'
import { formatMoney, compactMoney } from '../lib/format'
import { cn } from '../lib/cn'
import type { Transaction } from '../types/models'

export function Reports() {
  const transactions = useDataStore((s) => s.transactions)
  const { period, setPeriod, companyId } = useUiStore()

  const data = useMemo(() => {
    const live = byCompany(notDeleted(transactions), companyId)
    const range = getRange(period)
    const prevRange = getPreviousRange(period)
    const cur = byRange(live, range)
    return {
      range,
      cur,
      current: orderedCurrencies(totalsByCurrency(cur)),
      previous: totalsByCurrency(prevRange ? byRange(live, prevRange) : []),
    }
  }, [transactions, companyId, period])

  const primaryCurrency = data.current[0]?.currency

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text sm:text-2xl">Reports</h1>
        <p className="text-sm text-muted">{data.range.label}</p>
      </div>

      <CompanySwitcher />
      <Segmented
        value={period}
        onChange={setPeriod}
        options={PERIOD_OPTIONS.map((p) => ({ value: p.key, label: p.label }))}
        size="sm"
        className="max-w-md"
      />

      {data.current.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line px-6 py-12 text-center text-sm text-faint">
          No data for this period yet.
        </p>
      ) : (
        <>
          <SummaryCards current={data.current} previous={data.previous} showDelta={period !== 'all'} />

          {primaryCurrency && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <CategoryBreakdown title="Expenses by category" txs={data.cur} type="expense" currency={primaryCurrency} />
              <CategoryBreakdown title="Income by category" txs={data.cur} type="income" currency={primaryCurrency} />
            </div>
          )}

          {primaryCurrency && <BiggestEntries txs={data.cur} currency={primaryCurrency} />}
        </>
      )}
    </div>
  )
}

function CategoryBreakdown({
  title,
  txs,
  type,
  currency,
}: {
  title: string
  txs: Transaction[]
  type: 'income' | 'expense'
  currency: string
}) {
  const rows = byCategory(txs, type, currency)
  const total = rows.reduce((s, r) => s + r.amount, 0)
  const max = rows[0]?.amount ?? 1
  const color = type === 'income' ? 'var(--income)' : 'var(--expense)'

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold text-text">{title}</h3>
        <span className="tabular text-sm font-semibold" style={{ color }}>
          {formatMoney(total, currency)}
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-faint">No {type} recorded.</p>
      ) : (
        <div className="space-y-2.5">
          {rows.slice(0, 8).map((r) => (
            <div key={r.category}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="truncate text-text">{r.category}</span>
                <span className="tabular shrink-0 pl-2 text-muted">
                  {formatMoney(r.amount, currency)}
                  <span className="ml-1.5 text-xs text-faint">{Math.round((r.amount / total) * 100)}%</span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full" style={{ width: `${(r.amount / max) * 100}%`, backgroundColor: color }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

function BiggestEntries({ txs, currency }: { txs: Transaction[]; currency: string }) {
  const top = [...txs]
    .filter((t) => t.currency === currency && t.type !== 'transfer')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
  if (top.length === 0) return null
  return (
    <Card className="p-4">
      <h3 className="mb-3 text-sm font-semibold text-text">Largest entries</h3>
      <div className="space-y-2">
        {top.map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0 flex-1 truncate text-text">{t.note || t.category || t.type}</span>
            <span className={cn('tabular shrink-0 font-semibold', t.type === 'income' ? 'text-income' : 'text-expense')}>
              {compactMoney(t.type === 'expense' ? -t.amount : t.amount, currency)}
            </span>
          </div>
        ))}
      </div>
    </Card>
  )
}
