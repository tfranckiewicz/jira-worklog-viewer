import { useState } from 'react'
import type { JiraApi } from '../api/jira'
import type { WorklogFormValues } from '../types/jira'
import { useIssueSearch } from '../hooks/useIssueSearch'
import { parseJiraTimeToSeconds, formatSecondsLong } from '../utils/timeParser'
import { toDateKey } from '../utils/dateUtils'
import { Modal } from './ui/Modal'
import { Spinner } from './ui/Spinner'
import { t } from '../lib/i18n'

const CREATIVE_WORK_TAG = 'KUP50'

interface AddWorklogModalProps {
  api: JiraApi
  initialIssueKey?: string
  initialDate?: string
  onClose: () => void
  onSaved: () => void
}

export function AddWorklogModal({ api, initialIssueKey = '', initialDate = toDateKey(new Date()), onClose, onSaved }: AddWorklogModalProps) {
  const [values, setValues] = useState<WorklogFormValues>({
    issueKey: initialIssueKey,
    date: initialDate,
    timeSpent: '',
    comment: '',
  })
  const [creative, setCreative] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { issues, loading } = useIssueSearch(api, values.issueKey)
  const parsedSeconds = parseJiraTimeToSeconds(values.timeSpent)
  const isFuture = values.date > toDateKey(new Date())

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!values.issueKey.trim()) {
      setError(t('addWorklog.errorNoIssue'))
      return
    }

    if (!parsedSeconds || Number.isNaN(parsedSeconds) || parsedSeconds <= 0) {
      setError(t('addWorklog.errorBadDuration'))
      return
    }

    setSaving(true)
    try {
      await api.addWorklog({ ...values, issueKey: values.issueKey.trim().toUpperCase() })
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('addWorklog.errorSaveFailed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={t('addWorklog.title')} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <IssueField values={values} setValues={setValues} issues={issues} loading={loading} />
        <DateAndTimeFields values={values} setValues={setValues} parsedSeconds={parsedSeconds} isFuture={isFuture} />
        <DescriptionField values={values} setValues={setValues} creative={creative} setCreative={setCreative} />
        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving && <Spinner />}
            {t('addWorklog.saveWorklog')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

interface SharedFieldProps {
  values: WorklogFormValues
  setValues: React.Dispatch<React.SetStateAction<WorklogFormValues>>
}

function IssueField({
  values,
  setValues,
  issues,
  loading,
}: SharedFieldProps & { issues: Array<{ key: string; summary: string }>; loading: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{t('addWorklog.issueLabel')}</span>
      <input
        required
        value={values.issueKey}
        onChange={(event) => setValues((current) => ({ ...current, issueKey: event.target.value }))}
        list="issue-search-results"
        placeholder={t('addWorklog.issuePlaceholder')}
        className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none ring-blue-100 focus:border-blue-500 focus:ring-4"
      />
      <datalist id="issue-search-results">
        {issues.map((issue) => (
          <option key={issue.key} value={issue.key}>
            {issue.summary}
          </option>
        ))}
      </datalist>
      {loading && <p className="mt-1 text-xs text-slate-500">{t('addWorklog.searchingIssues')}</p>}
    </label>
  )
}

function DateAndTimeFields({
  values,
  setValues,
  parsedSeconds,
  isFuture,
}: SharedFieldProps & { parsedSeconds: number; isFuture: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">{t('addWorklog.dateLabel')}</span>
        <input
          required
          type="date"
          value={values.date}
          onChange={(event) => setValues((current) => ({ ...current, date: event.target.value }))}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none ring-blue-100 focus:border-blue-500 focus:ring-4"
        />
        {isFuture && <p className="mt-1 text-xs text-amber-700">{t('addWorklog.futureDateWarning')}</p>}
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">{t('addWorklog.timeSpentLabel')}</span>
        <input
          required
          value={values.timeSpent}
          onChange={(event) => setValues((current) => ({ ...current, timeSpent: event.target.value }))}
          placeholder={t('addWorklog.timeSpentPlaceholder')}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none ring-blue-100 focus:border-blue-500 focus:ring-4"
        />
        {parsedSeconds > 0 && <p className="mt-1 text-xs text-slate-500">{t('addWorklog.convertedTo', { value: formatSecondsLong(parsedSeconds) })}</p>}
      </label>
    </div>
  )
}

function DescriptionField({
  values,
  setValues,
  creative,
  setCreative,
}: SharedFieldProps & { creative: boolean; setCreative: (value: boolean) => void }) {
  return (
    <div>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">{t('addWorklog.commentLabel')}</span>
        <textarea
          value={values.comment}
          onChange={(event) => setValues((current) => ({ ...current, comment: event.target.value }))}
          placeholder={t('addWorklog.commentPlaceholder')}
          rows={3}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none ring-blue-100 focus:border-blue-500 focus:ring-4"
        />
      </label>
      <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
        {t('addWorklog.creativeWorkHint', { tag: CREATIVE_WORK_TAG })}
      </p>
      <label className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-700">
        <input
          type="checkbox"
          checked={creative}
          onChange={(event) => {
            const checked = event.target.checked
            setCreative(checked)
            if (checked && !values.comment.trim()) {
              setValues((current) => ({ ...current, comment: CREATIVE_WORK_TAG }))
            }
          }}
          className="size-4 rounded border-slate-300"
        />
        {t('addWorklog.creativeWorkCheckbox', { tag: CREATIVE_WORK_TAG })}
      </label>
    </div>
  )
}
