import type { PeriodColumn, PeriodGrouping } from '../types/jira'
import { dateLocale, t } from '../lib/i18n'

const DAY_MS = 24 * 60 * 60 * 1000

export function getCurrentQuarterRange(): { from: string; to: string } {
  const now = new Date()
  const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3
  const start = new Date(now.getFullYear(), quarterStartMonth, 1)
  const end = new Date(now.getFullYear(), quarterStartMonth + 3, 0)

  return {
    from: toDateKey(start),
    to: toDateKey(end),
  }
}

export function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function jiraStartedToDateKey(started: string): string {
  return started.slice(0, 10)
}

export function buildPeriodColumns(from: string, to: string, grouping: PeriodGrouping): PeriodColumn[] {
  if (grouping === 'week') {
    return buildWeekColumns(from, to)
  }

  if (grouping === 'month') {
    return buildMonthColumns(from, to)
  }

  const columns: PeriodColumn[] = []
  const current = parseDateKey(from)
  const end = parseDateKey(to)
  const today = toDateKey(new Date())

  while (current <= end) {
    const key = toDateKey(current)
    const weekday = current.getDay()
    columns.push({
      key,
      label: current.toLocaleDateString(dateLocale, { day: '2-digit', month: 'short' }),
      start: key,
      end: key,
      isWeekend: weekday === 0 || weekday === 6,
      isToday: key === today,
    })
    current.setTime(current.getTime() + DAY_MS)
  }

  return columns
}

export function getPeriodSeconds(dailySeconds: Record<string, number>, period: PeriodColumn): number {
  let total = 0
  const current = parseDateKey(period.start)
  const end = parseDateKey(period.end)

  while (current <= end) {
    total += dailySeconds[toDateKey(current)] ?? 0
    current.setTime(current.getTime() + DAY_MS)
  }

  return total
}

export function isDateInRange(dateKey: string, from: string, to: string): boolean {
  return dateKey >= from && dateKey <= to
}

function buildWeekColumns(from: string, to: string): PeriodColumn[] {
  const columns: PeriodColumn[] = []
  const current = startOfWeek(parseDateKey(from))
  const end = parseDateKey(to)
  const today = toDateKey(new Date())

  while (current <= end) {
    const weekStart = new Date(current)
    const weekEnd = new Date(current)
    weekEnd.setDate(weekEnd.getDate() + 6)

    const start = maxDateKey(toDateKey(weekStart), from)
    const finish = minDateKey(toDateKey(weekEnd), to)
    const weekNumber = getWeekNumber(weekStart)

    columns.push({
      key: `${weekStart.getFullYear()}-W${String(weekNumber).padStart(2, '0')}`,
      label: t('periods.weekLabel', { n: weekNumber }),
      start,
      end: finish,
      isWeekend: false,
      isToday: today >= start && today <= finish,
    })

    current.setDate(current.getDate() + 7)
  }

  return columns
}

function buildMonthColumns(from: string, to: string): PeriodColumn[] {
  const columns: PeriodColumn[] = []
  const current = parseDateKey(from)
  current.setDate(1)
  const end = parseDateKey(to)
  const today = toDateKey(new Date())

  while (current <= end) {
    const monthStart = new Date(current.getFullYear(), current.getMonth(), 1)
    const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0)
    const start = maxDateKey(toDateKey(monthStart), from)
    const finish = minDateKey(toDateKey(monthEnd), to)

    columns.push({
      key: `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`,
      label: current.toLocaleDateString(dateLocale, { month: 'short', year: 'numeric' }),
      start,
      end: finish,
      isWeekend: false,
      isToday: today >= start && today <= finish,
    })

    current.setMonth(current.getMonth() + 1)
  }

  return columns
}

function startOfWeek(date: Date): Date {
  const result = new Date(date)
  const day = result.getDay() || 7
  result.setDate(result.getDate() - day + 1)
  return result
}

function getWeekNumber(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNumber = target.getUTCDay() || 7
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber)
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1))
  return Math.ceil(((target.getTime() - yearStart.getTime()) / DAY_MS + 1) / 7)
}

function maxDateKey(a: string, b: string): string {
  return a > b ? a : b
}

function minDateKey(a: string, b: string): string {
  return a < b ? a : b
}
