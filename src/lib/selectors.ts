import type { Transaction, Company } from '../types/models'
import type { DateRange } from './dates'

export interface CurrencyTotals {
  currency: string
  income: number
  expense: number
  transferIn: number
  transferOut: number
  net: number // P&L net = income − expense (transfers are internal moves)
  count: number
}

export function notDeleted(txs: Transaction[]): Transaction[] {
  return txs.filter((t) => !t.deleted)
}

export function byCompany(txs: Transaction[], companyId: string): Transaction[] {
  if (companyId === 'all') return txs
  return txs.filter((t) => t.companyId === companyId)
}

export function byRange(txs: Transaction[], range: DateRange): Transaction[] {
  return txs.filter((t) => t.date >= range.start && t.date <= range.end)
}

/** Group totals per currency so MVR and USD are never summed together. */
export function totalsByCurrency(txs: Transaction[]): Record<string, CurrencyTotals> {
  const out: Record<string, CurrencyTotals> = {}
  for (const t of txs) {
    const c = (out[t.currency] ??= {
      currency: t.currency,
      income: 0,
      expense: 0,
      transferIn: 0,
      transferOut: 0,
      net: 0,
      count: 0,
    })
    c.count++
    if (t.type === 'income') c.income += t.amount
    else if (t.type === 'expense') c.expense += t.amount
    else if (t.type === 'transfer') {
      if (t.transferDirection === 'in') c.transferIn += t.amount
      else c.transferOut += t.amount
    }
  }
  for (const c of Object.values(out)) c.net = c.income - c.expense
  return out
}

/** Ordered currency list for a set of totals — primary (most activity) first. */
export function orderedCurrencies(totals: Record<string, CurrencyTotals>): CurrencyTotals[] {
  return Object.values(totals).sort((a, b) => b.count - a.count)
}

export function companyById(companies: Company[], id: string): Company | undefined {
  return companies.find((c) => c.id === id)
}

export function activeCompanies(companies: Company[]): Company[] {
  return companies.filter((c) => !c.archived)
}

/** Sum by category for a given type within a single currency. */
export function byCategory(
  txs: Transaction[],
  type: 'income' | 'expense',
  currency: string,
): { category: string; amount: number; count: number }[] {
  const map = new Map<string, { amount: number; count: number }>()
  for (const t of txs) {
    if (t.type !== type || t.currency !== currency) continue
    const key = t.category || 'Uncategorised'
    const e = map.get(key) ?? { amount: 0, count: 0 }
    e.amount += t.amount
    e.count++
    map.set(key, e)
  }
  return [...map.entries()]
    .map(([category, v]) => ({ category, ...v }))
    .sort((a, b) => b.amount - a.amount)
}
