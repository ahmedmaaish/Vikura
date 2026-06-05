import { useMemo, useState } from 'react'
import { Search, Eye, EyeOff } from 'lucide-react'
import { useDataStore } from '../stores/data'
import { useUiStore } from '../stores/ui'
import { CompanySwitcher } from '../components/CompanySwitcher'
import { Segmented } from '../components/ui/Segmented'
import { Input } from '../components/ui/Field'
import { TransactionCard } from '../components/TransactionCard'
import { PERIOD_OPTIONS } from '../lib/constants'
import { getRange, formatDate } from '../lib/dates'
import { notDeleted, byCompany, byRange } from '../lib/selectors'
import type { Transaction } from '../types/models'

type TypeFilter = 'all' | 'income' | 'expense' | 'transfer'

export function Ledger() {
  const transactions = useDataStore((s) => s.transactions)
  const companies = useDataStore((s) => s.companies)
  const { period, setPeriod, companyId, detailed, toggleDetailed } = useUiStore()
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [search, setSearch] = useState('')

  const groups = useMemo(() => {
    const range = getRange(period)
    let list = byRange(byCompany(notDeleted(transactions), companyId), range)
    if (typeFilter !== 'all') list = list.filter((t) => t.type === typeFilter)
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter((t) =>
        [t.note, t.detail, t.category, String(t.amount)].some((f) => f?.toLowerCase().includes(q)),
      )
    }
    // Group by day (list is already date-desc from the store).
    const map = new Map<string, Transaction[]>()
    for (const t of list) {
      const key = formatDate(t.date)
      const arr = map.get(key) ?? []
      arr.push(t)
      map.set(key, arr)
    }
    return { entries: [...map.entries()], count: list.length }
  }, [transactions, companyId, period, typeFilter, search])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-text sm:text-2xl">Ledger</h1>
        <button
          onClick={toggleDetailed}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-text"
        >
          {detailed ? <EyeOff size={16} /> : <Eye size={16} />}
          <span className="hidden sm:inline">{detailed ? 'Minimized' : 'Detailed'}</span>
        </button>
      </div>

      <CompanySwitcher />

      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes, categories, amounts…"
          className="pl-11"
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          value={typeFilter}
          onChange={setTypeFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'income', label: 'Income', activeColor: 'var(--income)' },
            { value: 'expense', label: 'Expense', activeColor: 'var(--expense)' },
          ]}
          size="sm"
          className="sm:max-w-xs"
        />
        <Segmented
          value={period}
          onChange={setPeriod}
          options={PERIOD_OPTIONS.map((p) => ({ value: p.key, label: p.label }))}
          size="sm"
          className="sm:max-w-md"
        />
      </div>

      <p className="text-xs text-faint">{groups.count} entries</p>

      {groups.count === 0 ? (
        <p className="rounded-2xl border border-dashed border-line px-6 py-12 text-center text-sm text-faint">
          No entries match these filters.
        </p>
      ) : (
        <div className="space-y-5">
          {groups.entries.map(([day, txs]) => (
            <div key={day}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">{day}</h3>
              <div className="space-y-2">
                {txs.map((t) => (
                  <TransactionCard key={t.id} tx={t} companies={companies} detailed={detailed} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
