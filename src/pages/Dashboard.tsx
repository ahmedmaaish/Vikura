import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff, Wallet } from 'lucide-react'
import { useDataStore } from '../stores/data'
import { useUiStore } from '../stores/ui'
import { useAuthStore } from '../stores/auth'
import { CompanySwitcher } from '../components/CompanySwitcher'
import { Segmented } from '../components/ui/Segmented'
import { SummaryCards } from '../components/SummaryCards'
import { TransactionCard } from '../components/TransactionCard'
import { InsightsStrip } from '../components/InsightsStrip'
import { PERIOD_OPTIONS } from '../lib/constants'
import { getRange, getPreviousRange } from '../lib/dates'
import {
  notDeleted,
  byCompany,
  byRange,
  totalsByCurrency,
  orderedCurrencies,
} from '../lib/selectors'
import { cn } from '../lib/cn'
import type { Transaction, Company } from '../types/models'

const FEED_LIMIT = 12

export function Dashboard() {
  const transactions = useDataStore((s) => s.transactions)
  const companies = useDataStore((s) => s.companies)
  const { period, setPeriod, companyId, detailed, toggleDetailed } = useUiStore()
  const user = useAuthStore((s) => s.user)

  const view = useMemo(() => {
    const live = byCompany(notDeleted(transactions), companyId)
    const range = getRange(period)
    const prevRange = getPreviousRange(period)
    const inRangeTx = byRange(live, range)
    const prevTx = prevRange ? byRange(live, prevRange) : []
    return {
      range,
      current: orderedCurrencies(totalsByCurrency(inRangeTx)),
      previous: totalsByCurrency(prevTx),
      income: inRangeTx.filter((t) => t.type === 'income'),
      expense: inRangeTx.filter((t) => t.type === 'expense'),
      hasAny: live.length > 0,
    }
  }, [transactions, companies, companyId, period])

  const greeting = (() => {
    const h = new Date().getHours()
    const part = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
    const name = user?.displayName?.split(' ')[0]
    return name ? `${part}, ${name}` : part
  })()

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text sm:text-2xl">{greeting}</h1>
        <p className="text-sm text-muted">Here’s where your money stands.</p>
      </div>

      <CompanySwitcher />

      <div className="flex items-center justify-between gap-3">
        <Segmented
          value={period}
          onChange={setPeriod}
          options={PERIOD_OPTIONS.map((p) => ({ value: p.key, label: p.label }))}
          size="sm"
          className="max-w-md"
        />
        <button
          onClick={toggleDetailed}
          className="hidden shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-text sm:inline-flex"
        >
          {detailed ? <EyeOff size={16} /> : <Eye size={16} />}
          {detailed ? 'Minimized' : 'Detailed'}
        </button>
      </div>
      <p className="-mt-2 text-xs text-faint">{view.range.label}</p>

      <SummaryCards current={view.current} previous={view.previous} showDelta={period !== 'all'} />

      <InsightsStrip />

      {!view.hasAny ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FeedColumn
            kind="income"
            title="Income"
            txs={view.income}
            companies={companies}
            detailed={detailed}
          />
          <FeedColumn
            kind="expense"
            title="Expense"
            txs={view.expense}
            companies={companies}
            detailed={detailed}
          />
        </div>
      )}

      {/* Mobile detailed toggle */}
      <button
        onClick={toggleDetailed}
        className="mx-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-surface-2 hover:text-text sm:hidden"
      >
        {detailed ? <EyeOff size={16} /> : <Eye size={16} />}
        {detailed ? 'Minimized view' : 'Detailed view'}
      </button>
    </div>
  )
}

function FeedColumn({
  kind,
  title,
  txs,
  companies,
  detailed,
}: {
  kind: 'income' | 'expense'
  title: string
  txs: Transaction[]
  companies: Company[]
  detailed: boolean
}) {
  const Icon = kind === 'income' ? ArrowDownLeft : ArrowUpRight
  const color = kind === 'income' ? 'text-income' : 'text-expense'
  const soft = kind === 'income' ? 'bg-income-soft' : 'bg-expense-soft'
  const shown = txs.slice(0, FEED_LIMIT)

  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn('grid size-7 place-items-center rounded-lg', soft)}>
            <Icon size={15} className={color} />
          </span>
          <h2 className="text-sm font-semibold text-text">{title}</h2>
          <span className="text-xs text-faint">({txs.length})</span>
        </div>
        {txs.length > FEED_LIMIT && (
          <Link to="/ledger" className="text-xs font-medium text-brand hover:underline">
            View all
          </Link>
        )}
      </div>
      <div className="space-y-2">
        {shown.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-3 py-6 text-center text-sm text-faint">
            No {kind} in this period.
          </p>
        ) : (
          shown.map((t) => (
            <TransactionCard key={t.id} tx={t} companies={companies} detailed={detailed} />
          ))
        )}
      </div>
    </section>
  )
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
        <Wallet size={24} />
      </div>
      <h3 className="mt-4 text-base font-semibold text-text">No entries yet</h3>
      <p className="mx-auto mt-1 max-w-xs text-sm text-muted">
        Tap <span className="font-medium text-income">Income</span> or{' '}
        <span className="font-medium text-expense">Expense</span> below to record your first
        transaction.
      </p>
    </div>
  )
}
