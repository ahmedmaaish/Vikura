import type { CategoryScope } from '../types/models'

export interface Currency {
  code: string
  symbol: string
  name: string
  decimals: number
}

// Currencies relevant to a Maldives-based operator with import/travel exposure.
export const CURRENCIES: Currency[] = [
  { code: 'MVR', symbol: 'Rf', name: 'Maldivian Rufiyaa', decimals: 2 },
  { code: 'USD', symbol: '$', name: 'US Dollar', decimals: 2 },
  { code: 'EUR', symbol: '€', name: 'Euro', decimals: 2 },
  { code: 'GBP', symbol: '£', name: 'British Pound', decimals: 2 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', decimals: 2 },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', decimals: 2 },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', decimals: 2 },
  { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee', decimals: 2 },
  { code: 'THB', symbol: '฿', name: 'Thai Baht', decimals: 2 },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', decimals: 2 },
]

export const DEFAULT_CURRENCY = 'MVR'

export function currencyOf(code: string): Currency {
  return CURRENCIES.find((c) => c.code === code) ?? { code, symbol: code, name: code, decimals: 2 }
}

// Palette used when creating companies / categories.
export const COMPANY_COLORS = [
  '#4C6FE0', // sapphire
  '#2BA4A0', // teal
  '#E0A94A', // amber
  '#C76B7A', // rose
  '#8B6FE0', // violet
  '#5AA469', // green
  '#E07A5F', // terracotta
  '#3FA7D6', // sky
  '#B07CC6', // mauve
  '#6C8AA6', // steel
]

// Seeded on first sign-up. The user can rename / re-colour / add more.
export const DEFAULT_COMPANIES: { name: string; currency: string; color: string }[] = [
  { name: 'Sabba Construction', currency: 'MVR', color: '#4C6FE0' },
  { name: 'Sabba Brother', currency: 'MVR', color: '#2BA4A0' },
  { name: 'Sabba Travel & Tours', currency: 'USD', color: '#E0A94A' },
  { name: 'Trio Mart', currency: 'MVR', color: '#C76B7A' },
]

export const DEFAULT_CATEGORIES: { name: string; type: CategoryScope }[] = [
  // Expense
  { name: 'Salaries & Wages', type: 'expense' },
  { name: 'Supplier Payment', type: 'expense' },
  { name: 'Materials', type: 'expense' },
  { name: 'Rent', type: 'expense' },
  { name: 'Utilities', type: 'expense' },
  { name: 'Transport', type: 'expense' },
  { name: 'Fuel', type: 'expense' },
  { name: 'Equipment', type: 'expense' },
  { name: 'Maintenance', type: 'expense' },
  { name: 'Government & Fees', type: 'expense' },
  { name: 'Bank Charges', type: 'expense' },
  { name: 'Loan Repayment', type: 'expense' },
  { name: 'Office', type: 'expense' },
  { name: 'Marketing', type: 'expense' },
  { name: 'Staff Welfare', type: 'expense' },
  { name: 'Misc / Other', type: 'expense' },
  // Income
  { name: 'Sales', type: 'income' },
  { name: 'Project Payment', type: 'income' },
  { name: 'Service Income', type: 'income' },
  { name: 'Booking / Tour', type: 'income' },
  { name: 'Commission', type: 'income' },
  { name: 'Refund', type: 'income' },
  { name: 'Capital Injection', type: 'income' },
  { name: 'Interest', type: 'income' },
  { name: 'Other Income', type: 'income' },
]

export const PERIOD_OPTIONS = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
  { key: 'all', label: 'All' },
] as const

export type PeriodKey = (typeof PERIOD_OPTIONS)[number]['key']
