import { useEffect, useMemo, useState } from 'react'
import { AddWorklogModal } from './components/AddWorklogModal'
import { CalendarView } from './components/CalendarView'
import { EditWorklogModal } from './components/EditWorklogModal'
import { FilterBar } from './components/FilterBar'
import { LoginForm } from './components/LoginForm'
import { TimesheetTable } from './components/TimesheetTable'
import { Toast, type ToastState } from './components/ui/Toast'
import { useJiraAuth } from './hooks/useJiraAuth'
import { useWorklogs } from './hooks/useWorklogs'
import type { Filters, JiraProject, Worklog } from './types/jira'
import { buildPeriodColumns, getCurrentQuarterRange, getPeriodSeconds, toDateKey } from './utils/dateUtils'
import { formatSeconds } from './utils/timeParser'
import { isExtensionPage } from './lib/browserEnv'
import { loadStoredFilters, saveFilters } from './lib/filtersStorage'
import { resolveDatePreset } from './lib/dateRangePresets'
import { t } from './lib/i18n'

function App() {
  const { auth, api, isAuthenticated, isChromeExtension, activeJiraDomain, login, loginWithBrowserSession, logout } = useJiraAuth()
  const isExtensionTab = isExtensionPage() && new URLSearchParams(window.location.search).get('view') === 'tab'
  const quarter = useMemo(() => getCurrentQuarterRange(), [])
  const storedFilters = useMemo(() => loadStoredFilters(), [])
  // "Rolling" presets (this week, last 7 days, ...) are recomputed relative to
  // today on every load — only a "custom" range is restored verbatim from storage.
  const initialPreset = storedFilters?.datePreset ?? 'custom'
  const initialPresetRange = useMemo(() => resolveDatePreset(initialPreset), [initialPreset])
  const [filters, setFilters] = useState<Filters>({
    from: initialPresetRange?.from ?? storedFilters?.from ?? quarter.from,
    to: initialPresetRange?.to ?? storedFilters?.to ?? quarter.to,
    projectKeys: storedFilters?.projectKeys ?? [],
    grouping: storedFilters?.grouping ?? 'day',
    timeFormat: storedFilters?.timeFormat ?? 'hours',
    datePreset: initialPreset,
  })
  const [projects, setProjects] = useState<JiraProject[]>([])
  const [activeView, setActiveView] = useState<'table' | 'calendar'>(storedFilters?.activeView ?? 'table')
  const [calendarMonth, setCalendarMonth] = useState(
    (initialPresetRange?.from ?? storedFilters?.from ?? quarter.from).slice(0, 7),
  )
  const [addModal, setAddModal] = useState<{ issueKey?: string; date?: string } | null>(null)
  const [editWorklog, setEditWorklog] = useState<Worklog | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)
  const { worklogs, rows, loading, loadWorklogs } = useWorklogs(api)
  const periods = useMemo(() => buildPeriodColumns(filters.from, filters.to, filters.grouping), [filters.from, filters.to, filters.grouping])

  useEffect(() => {
    if (!api) {
      return
    }

    api
      .getProjects()
      .then(setProjects)
      .catch((err) => setToast({ type: 'error', message: err instanceof Error ? err.message : t('app.errorLoadProjects') }))
  }, [api])

  useEffect(() => {
    saveFilters({ ...filters, activeView })
  }, [filters, activeView])

  if (!isAuthenticated || !api || !auth) {
    return (
      <LoginForm
        onLogin={login}
        onBrowserSessionLogin={loginWithBrowserSession}
        activeJiraDomain={activeJiraDomain}
        isChromeExtension={isChromeExtension}
      />
    )
  }

  async function reload() {
    const loadError = await loadWorklogs(filters)
    if (loadError) {
      setToast({ type: 'error', message: loadError })
    }
  }

  function handleExportCsv() {
    const csv = buildCsv(rows, periods, filters.timeFormat)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `jira-worklogs-${filters.from}-${filters.to}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  async function handleSaved(message: string) {
    setAddModal(null)
    setEditWorklog(null)
    setToast({ type: 'success', message })
    await reload()
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Jira Worklog Viewer</p>
            <h1 className="text-2xl font-bold text-slate-950">{t('app.heading')}</h1>
            <p className="text-sm text-slate-500">
              {auth.email} @ {auth.domain} · {auth.mode === 'browserSession' ? t('app.modeBrowserSession') : t('common.apiToken')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isChromeExtension && !isExtensionTab && (
              <button type="button" onClick={openExtensionTab} className="rounded-xl border border-blue-200 px-4 py-2 font-semibold text-blue-700 hover:bg-blue-50">
                {t('app.openInTab')}
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveView('table')}
              className={`rounded-xl px-4 py-2 font-semibold ${activeView === 'table' ? 'bg-blue-600 text-white' : 'border border-slate-300 text-slate-700'}`}
            >
              {t('app.viewTable')}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('calendar')}
              className={`rounded-xl px-4 py-2 font-semibold ${activeView === 'calendar' ? 'bg-blue-600 text-white' : 'border border-slate-300 text-slate-700'}`}
            >
              {t('app.viewCalendar')}
            </button>
            <button type="button" onClick={logout} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">
              {t('app.logout')}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] space-y-4 px-4 py-5">
        <FilterBar
          filters={filters}
          projects={projects}
          loading={loading}
          onChange={(nextFilters) => {
            setFilters(nextFilters)
            setCalendarMonth(nextFilters.from.slice(0, 7))
          }}
          onLoad={reload}
          onAddWorklog={() => setAddModal({ date: toDateKey(new Date()) })}
          onExportCsv={handleExportCsv}
        />

        {activeView === 'table' ? (
          <TimesheetTable
            rows={rows}
            periods={periods}
            loading={loading}
            timeFormat={filters.timeFormat}
            onCellClick={(issueKey, date) => setAddModal({ issueKey, date })}
          />
        ) : (
          <CalendarView
            month={calendarMonth}
            worklogs={worklogs}
            timeFormat={filters.timeFormat}
            onMonthChange={setCalendarMonth}
            onDayClick={(date) => setAddModal({ date })}
            onWorklogClick={setEditWorklog}
          />
        )}
      </div>

      {addModal && (
        <AddWorklogModal
          api={api}
          initialIssueKey={addModal.issueKey}
          initialDate={addModal.date}
          onClose={() => setAddModal(null)}
          onSaved={() => void handleSaved(t('app.toastWorklogAdded'))}
        />
      )}
      {editWorklog && (
        <EditWorklogModal
          api={api}
          worklog={editWorklog}
          onClose={() => setEditWorklog(null)}
          onSaved={() => void handleSaved(t('app.toastWorklogUpdated'))}
          onDeleted={() => void handleSaved(t('app.toastWorklogDeleted'))}
        />
      )}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </main>
  )
}

function buildCsv(rows: ReturnType<typeof useWorklogs>['rows'], periods: ReturnType<typeof buildPeriodColumns>, timeFormat: Filters['timeFormat']): string {
  const header = [t('csv.issueKey'), t('csv.summary'), t('csv.total'), t('csv.workLogTag'), ...periods.map((period) => period.label)]
  const lines = rows.map((row) => [
    row.issueKey,
    row.issueSummary,
    formatSeconds(row.totalSeconds, timeFormat),
    row.workLogTag,
    ...periods.map((period) => formatSeconds(getPeriodSeconds(row.dailySeconds, period), timeFormat)),
  ])

  return [header, ...lines].map((line) => line.map(escapeCsv).join(',')).join('\n')
}

function escapeCsv(value: string): string {
  return `"${value.replace(/"/g, '""')}"`
}

interface ChromeTabsApi {
  runtime?: {
    getURL: (path: string) => string
  }
  tabs?: {
    create: (createProperties: { url: string }) => void
  }
}

function openExtensionTab() {
  const chromeApi = (globalThis as typeof globalThis & { chrome?: ChromeTabsApi }).chrome
  const url = chromeApi?.runtime?.getURL ? chromeApi.runtime.getURL('index.html?view=tab') : `${window.location.origin}/index.html?view=tab`

  if (chromeApi?.tabs?.create) {
    chromeApi.tabs.create({ url })
    return
  }

  window.open(url, '_blank', 'noopener,noreferrer')
}

export default App
