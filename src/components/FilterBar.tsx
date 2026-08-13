import { useMemo, useState } from 'react'
import type { Filters, JiraProject } from '../types/jira'
import { Spinner } from './ui/Spinner'
import { resolveDatePreset, type DatePreset } from '../lib/dateRangePresets'
import { t } from '../lib/i18n'

interface FilterBarProps {
  filters: Filters
  projects: JiraProject[]
  loading: boolean
  onChange: (filters: Filters) => void
  onLoad: () => void
  onAddWorklog: () => void
  onExportCsv: () => void
}

const DATE_PRESET_OPTIONS: Array<{ value: DatePreset; labelKey: string }> = [
  { value: 'custom', labelKey: 'filters.presetCustom' },
  { value: 'today', labelKey: 'filters.presetToday' },
  { value: 'yesterday', labelKey: 'filters.presetYesterday' },
  { value: 'thisWeek', labelKey: 'filters.presetThisWeek' },
  { value: 'lastWeek', labelKey: 'filters.presetLastWeek' },
  { value: 'thisMonth', labelKey: 'filters.presetThisMonth' },
  { value: 'lastMonth', labelKey: 'filters.presetLastMonth' },
  { value: 'last7', labelKey: 'filters.presetLast7' },
  { value: 'last30', labelKey: 'filters.presetLast30' },
]

export function FilterBar({ filters, projects, loading, onChange, onLoad, onAddWorklog, onExportCsv }: FilterBarProps) {
  function handlePresetChange(preset: DatePreset) {
    const range = resolveDatePreset(preset)
    onChange(range ? { ...filters, datePreset: preset, ...range } : { ...filters, datePreset: preset })
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 lg:grid-cols-[repeat(7,minmax(0,1fr))_auto]">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{t('filters.quickRange')}</span>
          <select
            value={filters.datePreset ?? 'custom'}
            onChange={(event) => handlePresetChange(event.target.value as DatePreset)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2"
          >
            {DATE_PRESET_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.labelKey)}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{t('filters.from')}</span>
          <input
            type="date"
            value={filters.from}
            onChange={(event) => onChange({ ...filters, datePreset: 'custom', from: event.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{t('filters.to')}</span>
          <input
            type="date"
            value={filters.to}
            onChange={(event) => onChange({ ...filters, datePreset: 'custom', to: event.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2"
          />
        </label>
        <ProjectPicker
          projects={projects}
          selectedKeys={filters.projectKeys}
          onChange={(projectKeys) => onChange({ ...filters, projectKeys })}
        />
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{t('filters.grouping')}</span>
          <select
            value={filters.grouping}
            onChange={(event) => onChange({ ...filters, grouping: event.target.value as Filters['grouping'] })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2"
          >
            <option value="day">{t('filters.groupingDay')}</option>
            <option value="week">{t('filters.groupingWeek')}</option>
            <option value="month">{t('filters.groupingMonth')}</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{t('filters.timeFormat')}</span>
          <select
            value={filters.timeFormat}
            onChange={(event) => onChange({ ...filters, timeFormat: event.target.value as Filters['timeFormat'] })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2"
          >
            <option value="hours">{t('filters.timeFormatHours')}</option>
            <option value="days">{t('filters.timeFormatDays')}</option>
          </select>
        </label>
        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={onLoad}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading && <Spinner />}
            {t('filters.load')}
          </button>
          <button type="button" onClick={onAddWorklog} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">
            {t('filters.addWorklog')}
          </button>
          <button type="button" onClick={onExportCsv} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">
            {t('filters.exportCsv')}
          </button>
        </div>
      </div>
    </section>
  )
}

interface ProjectPickerProps {
  projects: JiraProject[]
  selectedKeys: string[]
  onChange: (projectKeys: string[]) => void
}

function ProjectPicker({ projects, selectedKeys, onChange }: ProjectPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys])
  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
      return projects
    }

    return projects.filter((project) => `${project.key} ${project.name}`.toLowerCase().includes(normalizedQuery))
  }, [projects, query])
  const selectedProjects = useMemo(() => projects.filter((project) => selectedSet.has(project.key)), [projects, selectedSet])
  const summary = getProjectSummary(selectedProjects, projects.length)

  function toggleProject(projectKey: string) {
    if (selectedSet.has(projectKey)) {
      onChange(selectedKeys.filter((key) => key !== projectKey))
      return
    }

    onChange([...selectedKeys, projectKey])
  }

  function selectVisibleProjects() {
    const merged = new Set(selectedKeys)
    filteredProjects.forEach((project) => merged.add(project.key))
    onChange([...merged])
  }

  return (
    <div className="relative block lg:col-span-2">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{t('projects.label')}</span>
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="flex h-[42px] w-full items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-900 shadow-sm transition hover:border-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
      >
        <span className={selectedKeys.length ? 'truncate font-medium text-slate-900' : 'truncate text-slate-500'}>{summary}</span>
        <span className="text-slate-400">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 p-3">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('projects.searchPlaceholder')}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-100 focus:border-blue-500 focus:ring-4"
              autoFocus
            />
            <div className="mt-2 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">
                {selectedKeys.length === 0 ? t('projects.noSelectionHint') : t('projects.selectedCount', { count: selectedKeys.length })}
              </span>
              <div className="flex gap-2">
                <button type="button" onClick={selectVisibleProjects} className="font-semibold text-blue-700 hover:text-blue-900">
                  {t('projects.selectVisible')}
                </button>
                <button type="button" onClick={() => onChange([])} className="font-semibold text-slate-600 hover:text-slate-900">
                  {t('projects.clear')}
                </button>
              </div>
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto p-2">
            {filteredProjects.length === 0 && <p className="px-3 py-6 text-center text-sm text-slate-500">{t('projects.notFound')}</p>}
            {filteredProjects.map((project) => (
              <label key={project.id} className="flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2 hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={selectedSet.has(project.key)}
                  onChange={() => toggleProject(project.key)}
                  className="mt-1 size-4 rounded border-slate-300 text-blue-600"
                />
                <span className="min-w-0">
                  <span className="block font-semibold text-slate-900">{project.key}</span>
                  <span className="block truncate text-sm text-slate-500">{project.name}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function getProjectSummary(selectedProjects: JiraProject[], totalCount: number): string {
  if (selectedProjects.length === 0) {
    return totalCount ? t('projects.all') : t('projects.loadingProjects')
  }

  if (selectedProjects.length <= 2) {
    return selectedProjects.map((project) => project.key).join(', ')
  }

  return `${selectedProjects
    .slice(0, 2)
    .map((project) => project.key)
    .join(', ')} +${selectedProjects.length - 2}`
}
