import { currencyOf } from './constants'

/** Format a number with grouping and fixed decimals (no currency symbol). */
export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

/**
 * Money formatting with the currency's own symbol. We prefix our own symbols
 * (e.g. "Rf") rather than relying on Intl currency display, which renders MVR
 * inconsistently across browsers.
 */
export function formatMoney(
  value: number,
  currencyCode: string,
  opts: { sign?: boolean; symbol?: boolean } = {},
): string {
  const cur = currencyOf(currencyCode)
  const { sign = false, symbol = true } = opts
  const abs = Math.abs(value)
  const num = formatNumber(abs, cur.decimals)
  const prefix = symbol ? `${cur.symbol} ` : ''
  const signStr = sign ? (value < 0 ? '−' : '+') : value < 0 ? '−' : ''
  return `${signStr}${prefix}${num}`
}

/** Compact money for charts / tight summary chips: Rf 1.2M, $ 12.4K. */
export function compactMoney(value: number, currencyCode: string): string {
  const cur = currencyOf(currencyCode)
  const abs = Math.abs(value)
  let out: string
  if (abs >= 1_000_000) out = (abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1) + 'M'
  else if (abs >= 1_000) out = (abs / 1_000).toFixed(abs >= 10_000 ? 0 : 1) + 'K'
  else out = formatNumber(abs, abs % 1 === 0 ? 0 : cur.decimals)
  return `${value < 0 ? '−' : ''}${cur.symbol} ${out}`
}

/** Parse a free-typed amount ("1,250.50", "1250") into a number, or NaN. */
export function parseAmount(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '')
  if (cleaned === '' || cleaned === '.') return NaN
  return Number(cleaned)
}

/** Live grouping for the amount input as the user types (keeps decimals raw). */
export function groupAmountInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '')
  if (cleaned === '') return ''
  const firstDot = cleaned.indexOf('.')
  let intPart = firstDot === -1 ? cleaned : cleaned.slice(0, firstDot)
  let decPart = firstDot === -1 ? '' : cleaned.slice(firstDot + 1).replace(/\./g, '')
  intPart = intPart.replace(/^0+(?=\d)/, '')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  if (firstDot === -1) return grouped
  return `${grouped || '0'}.${decPart.slice(0, 2)}`
}

/** Percentage delta between current and previous, guarding divide-by-zero. */
export function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null // null = "new" (no baseline)
  return ((current - previous) / Math.abs(previous)) * 100
}

export function formatPct(value: number | null): string {
  if (value === null) return '—'
  const r = Math.round(value)
  return `${r > 0 ? '+' : ''}${r}%`
}
