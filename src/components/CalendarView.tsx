import { useMemo } from 'react'
import type { TimeFormat, Worklog } from '../types/jira'
import { jiraStartedToDateKey, parseDateKey, toDateKey } from '../utils/dateUtils'
import { formatSeconds } from '../utils/timeParser'
import { dateLocale, tList } from '../lib/i18n'

interface CalendarViewProps {
  month: string
  worklogs: Worklog[]
  timeFormat: TimeFormat
  onMonthChange: (month: string) => void
  onDayClick: (date: string) => void
  onWorklogClick: (worklog: Worklog) => void
}

export function CalendarView({ month, worklogs, timeFormat, onMonthChange, onDayClick, onWorklogClick }: CalendarViewProps) {
  const weekdayLabels = tList('calendar.weekdayLabels')
  const monthDate = useMemo(() => parseDateKey(`${month}-01`), [month])
  const days = useMemo(() => buildCalendarDays(monthDate), [monthDate])
  const worklogsByDay = useMemo(() => groupWorklogsByDay(worklogs), [worklogs])

  function moveMonth(delta: number) {
    const next = new Date(monthDate)
    next.setMonth(next.getMonth() + delta)
    onMonthChange(toDateKey(next).slice(0, 7))
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" onClick={() => moveMonth(-1)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50">
          &lt;
        </button>
        <h2 className="text-xl font-bold text-slate-950">
          {monthDate.toLocaleDateString(dateLocale, { month: 'long', year: 'numeric' })}
        </h2>
        <button type="button" onClick={() => moveMonth(1)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50">
          &gt;
        </button>
      </div>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
        {weekdayLabels.map((day) => (
          <div key={day} className="bg-slate-100 px-2 py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
            {day}
          </div>
        ))}
        {days.map((date) => {
          const dateKey = toDateKey(date)
          const dayWorklogs = worklogsByDay.get(dateKey) ?? []
          const isCurrentMonth = date.getMonth() === monthDate.getMonth()
          const total = dayWorklogs.reduce((sum, worklog) => sum + worklog.timeSpentSeconds, 0)

          return (
            <button
              type="button"
              key={dateKey}
              onClick={() => onDayClick(dateKey)}
              className={`min-h-32 bg-white p-2 text-left align-top transition hover:bg-blue-50 ${!isCurrentMonth ? 'opacity-40' : ''}`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-semibold text-slate-700">{date.getDate()}</span>
                {total > 0 && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">{formatSeconds(total, timeFormat)}</span>}
              </div>
              <div className="space-y-1">
                {dayWorklogs.map((worklog) => (
                  <span
                    key={worklog.id}
                    role="button"
                    tabIndex={0}
                    onClick={(event) => {
                      event.stopPropagation()
                      onWorklogClick(worklog)
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.stopPropagation()
                        onWorklogClick(worklog)
                      }
                    }}
                    className="block rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-blue-100"
                  >
                    {worklog.issueKey} - {formatSeconds(worklog.timeSpentSeconds, timeFormat)}
                  </span>
                ))}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function groupWorklogsByDay(worklogs: Worklog[]): Map<string, Worklog[]> {
  const result = new Map<string, Worklog[]>()

  for (const worklog of worklogs) {
    const dateKey = jiraStartedToDateKey(worklog.started)
    result.set(dateKey, [...(result.get(dateKey) ?? []), worklog])
  }

  return result
}

function buildCalendarDays(monthDate: Date): Date[] {
  const first = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1)
  const start = new Date(first)
  const day = start.getDay() || 7
  start.setDate(start.getDate() - day + 1)

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return date
  })
}
