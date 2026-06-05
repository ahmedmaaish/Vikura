import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  subDays,
  subWeeks,
  subMonths,
  subYears,
  format,
  isToday,
  isYesterday,
  formatDistanceToNowStrict,
} from 'date-fns'
import type { PeriodKey } from './constants'

export interface DateRange {
  start: number
  end: number
  label: string
}

const WEEK_OPTS = { weekStartsOn: 1 as const } // Monday

/** The active window for a period, anchored at `ref` (default: now). */
export function getRange(period: PeriodKey, ref: number = Date.now()): DateRange {
  const d = new Date(ref)
  switch (period) {
    case 'day':
      return { start: +startOfDay(d), end: +endOfDay(d), label: format(d, 'EEE, d MMM yyyy') }
    case 'week':
      return {
        start: +startOfWeek(d, WEEK_OPTS),
        end: +endOfWeek(d, WEEK_OPTS),
        label: `${format(startOfWeek(d, WEEK_OPTS), 'd MMM')} – ${format(endOfWeek(d, WEEK_OPTS), 'd MMM yyyy')}`,
      }
    case 'month':
      return { start: +startOfMonth(d), end: +endOfMonth(d), label: format(d, 'MMMM yyyy') }
    case 'year':
      return { start: +startOfYear(d), end: +endOfYear(d), label: format(d, 'yyyy') }
    case 'all':
    default:
      return { start: 0, end: Number.MAX_SAFE_INTEGER, label: 'All time' }
  }
}

/** The immediately preceding comparable window (for % change). */
export function getPreviousRange(period: PeriodKey, ref: number = Date.now()): DateRange | null {
  const d = new Date(ref)
  switch (period) {
    case 'day':
      return getRange('day', +subDays(d, 1))
    case 'week':
      return getRange('week', +subWeeks(d, 1))
    case 'month':
      return getRange('month', +subMonths(d, 1))
    case 'year':
      return getRange('year', +subYears(d, 1))
    case 'all':
    default:
      return null
  }
}

export function inRange(ts: number, range: DateRange): boolean {
  return ts >= range.start && ts <= range.end
}

/** For the local <input type="datetime-local"> value. */
export function toLocalInputValue(ts: number): string {
  return format(new Date(ts), "yyyy-MM-dd'T'HH:mm")
}

export function fromLocalInputValue(value: string): number {
  return +new Date(value)
}

export function formatDate(ts: number): string {
  return format(new Date(ts), 'd MMM yyyy')
}

export function formatDateTime(ts: number): string {
  return format(new Date(ts), 'd MMM yyyy, h:mm a')
}

export function formatTime(ts: number): string {
  return format(new Date(ts), 'h:mm a')
}

/** Friendly relative label used on transaction cards. */
export function smartDate(ts: number): string {
  const d = new Date(ts)
  if (isToday(d)) return `Today, ${format(d, 'h:mm a')}`
  if (isYesterday(d)) return `Yesterday, ${format(d, 'h:mm a')}`
  return format(d, 'd MMM yyyy')
}

export function relativeTime(ts: number): string {
  return formatDistanceToNowStrict(new Date(ts), { addSuffix: true })
}

/** Group key for charts based on the chosen period granularity. */
export function bucketKey(ts: number, period: PeriodKey): string {
  const d = new Date(ts)
  switch (period) {
    case 'day':
      return format(d, 'HH:00')
    case 'week':
    case 'month':
      return format(d, 'd MMM')
    case 'year':
      return format(d, 'MMM')
    case 'all':
    default:
      return format(d, 'MMM yy')
  }
}
