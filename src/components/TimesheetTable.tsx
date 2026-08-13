import type { PeriodColumn, TimeFormat, TimesheetRow } from '../types/jira'
import { formatSeconds } from '../utils/timeParser'
import { getPeriodSeconds } from '../utils/dateUtils'
import { Badge } from './ui/Badge'
import { t } from '../lib/i18n'

interface TimesheetTableProps {
  rows: TimesheetRow[]
  periods: PeriodColumn[]
  loading: boolean
  timeFormat: TimeFormat
  onCellClick: (issueKey: string, date: string) => void
}

export function TimesheetTable({ rows, periods, loading, timeFormat, onCellClick }: TimesheetTableProps) {
  const columnTotals = periods.map((period) => rows.reduce((sum, row) => sum + getPeriodSeconds(row.dailySeconds, period), 0))
  const grandTotal = rows.reduce((sum, row) => sum + row.totalSeconds, 0)

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="sticky left-0 z-20 min-w-32 bg-slate-50 px-3 py-3">{t('table.issue')}</th>
              <th className="min-w-72 px-3 py-3">{t('table.summary')}</th>
              <th className="min-w-24 px-3 py-3 text-right">{t('table.total')}</th>
              <th className="min-w-28 px-3 py-3">{t('table.tag')}</th>
              {periods.map((period) => (
                <th
                  key={period.key}
                  className={`min-w-24 px-3 py-3 text-right ${period.isWeekend ? 'bg-slate-200/70' : ''} ${
                    period.isToday ? 'bg-yellow-100 text-yellow-800' : ''
                  }`}
                >
                  {period.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && <SkeletonRows columns={periods.length + 4} />}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={periods.length + 4} className="px-4 py-12 text-center text-slate-500">
                  {t('table.empty')}
                </td>
              </tr>
            )}
            {!loading &&
              rows.map((row) => (
                <tr key={row.issueKey} className="border-b border-slate-100 hover:bg-slate-50/70">
                  <td className="sticky left-0 z-10 bg-white px-3 py-3 font-semibold text-blue-700">
                    <a href={row.issueUrl} target="_blank" rel="noreferrer" className="hover:underline">
                      {row.issueKey}
                    </a>
                  </td>
                  <td className="max-w-80 px-3 py-3 text-slate-700" title={row.issueSummary}>
                    {truncate(row.issueSummary, 50)}
                  </td>
                  <td className="px-3 py-3 text-right font-semibold text-slate-900">{formatSeconds(row.totalSeconds, timeFormat)}</td>
                  <td className="px-3 py-3">
                    <Badge tone={row.workLogTag === 'KUP50' ? 'green' : 'gray'}>{row.workLogTag}</Badge>
                  </td>
                  {periods.map((period) => {
                    const seconds = getPeriodSeconds(row.dailySeconds, period)
                    return (
                      <td key={period.key} className="px-2 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onCellClick(row.issueKey, period.start)}
                          className={`min-h-9 w-full rounded-lg px-2 text-right transition hover:bg-blue-100 ${
                            seconds > 0 ? 'bg-blue-50 font-semibold text-blue-800' : 'text-slate-300'
                          }`}
                        >
                          {formatSeconds(seconds, timeFormat)}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
          </tbody>
          {!loading && rows.length > 0 && (
            <tfoot>
              <tr className="bg-slate-900 font-semibold text-white">
                <td className="sticky left-0 z-10 bg-slate-900 px-3 py-3">{t('table.total')}</td>
                <td className="px-3 py-3"></td>
                <td className="px-3 py-3 text-right">{formatSeconds(grandTotal, timeFormat)}</td>
                <td className="px-3 py-3"></td>
                {columnTotals.map((seconds, index) => (
                  <td key={periods[index].key} className="px-3 py-3 text-right">
                    {formatSeconds(seconds, timeFormat)}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  )
}

function SkeletonRows({ columns }: { columns: number }) {
  return (
    <>
      {Array.from({ length: 6 }, (_, rowIndex) => (
        <tr key={rowIndex} className="border-b border-slate-100">
          {Array.from({ length: columns }, (_, columnIndex) => (
            <td key={columnIndex} className="px-3 py-3">
              <div className="h-5 animate-pulse rounded bg-slate-200" />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

function truncate(value: string, length: number): string {
  return value.length > length ? `${value.slice(0, length - 1)}…` : value
}
