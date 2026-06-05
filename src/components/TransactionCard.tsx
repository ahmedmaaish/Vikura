import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Paperclip } from 'lucide-react'
import type { Transaction, Company } from '../types/models'
import { CompanyTag } from './ui/Chip'
import { useEntryStore } from '../stores/entry'
import { companyById } from '../lib/selectors'
import { formatMoney } from '../lib/format'
import { smartDate } from '../lib/dates'
import { cn } from '../lib/cn'

interface Props {
  tx: Transaction
  companies: Company[]
  detailed: boolean
}

export function TransactionCard({ tx, companies, detailed }: Props) {
  const openEdit = useEntryStore((s) => s.openEdit)
  const company = companyById(companies, tx.companyId)

  const isIncome = tx.type === 'income' || (tx.type === 'transfer' && tx.transferDirection === 'in')
  const signedValue = isIncome ? tx.amount : -tx.amount
  const color = isIncome ? 'text-income' : 'text-expense'
  const Icon = tx.type === 'transfer' ? ArrowLeftRight : isIncome ? ArrowDownLeft : ArrowUpRight

  const title = tx.note || tx.category || (tx.type === 'transfer' ? 'Transfer' : isIncome ? 'Income' : 'Expense')

  return (
    <button
      onClick={() => openEdit(tx)}
      className="group w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-left transition-colors hover:border-line-strong hover:bg-surface-2 focus-ring"
    >
      <div className="flex items-start gap-3">
        <div
          className={cn('mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg', isIncome ? 'bg-income-soft' : 'bg-expense-soft')}
        >
          <Icon size={17} className={color} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 flex-1 truncate text-sm font-medium text-text">{title}</p>
            <p className={cn('tabular shrink-0 text-sm font-semibold', color)}>
              {formatMoney(signedValue, tx.currency, { sign: true })}
            </p>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-faint">
            {company && <CompanyTag name={company.name} color={company.color} />}
            <span className="truncate">{smartDate(tx.date)}</span>
            {tx.attachments?.length ? <Paperclip size={12} /> : null}
          </div>

          {detailed && (
            <div className="mt-2 space-y-1 border-t border-line pt-2 text-xs text-muted">
              {tx.category && (
                <p>
                  <span className="text-faint">Category: </span>
                  {tx.category}
                </p>
              )}
              {tx.detail && <p className="whitespace-pre-wrap leading-relaxed">{tx.detail}</p>}
              {tx.createdByName && (
                <p className="text-faint">Added by {tx.createdByName}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </button>
  )
}
