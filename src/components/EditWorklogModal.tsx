import { useState } from 'react'
import type { JiraApi } from '../api/jira'
import type { Worklog, WorklogFormValues } from '../types/jira'
import { jiraStartedToDateKey } from '../utils/dateUtils'
import { formatSecondsLong, parseJiraTimeToSeconds } from '../utils/timeParser'
import { Modal } from './ui/Modal'
import { Spinner } from './ui/Spinner'
import { t } from '../lib/i18n'

interface EditWorklogModalProps {
  api: JiraApi
  worklog: Worklog
  onClose: () => void
  onSaved: () => void
  onDeleted: () => void
}

export function EditWorklogModal({ api, worklog, onClose, onSaved, onDeleted }: EditWorklogModalProps) {
  const [values, setValues] = useState<WorklogFormValues>({
    issueKey: worklog.issueKey,
    date: jiraStartedToDateKey(worklog.started),
    timeSpent: worklog.timeSpent,
    comment: worklog.comment ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const parsedSeconds = parseJiraTimeToSeconds(values.timeSpent)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!parsedSeconds || Number.isNaN(parsedSeconds) || parsedSeconds <= 0) {
      setError(t('editWorklog.errorBadDuration'))
      return
    }

    setBusy(true)
    try {
      await api.updateWorklog(worklog.id, values)
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('editWorklog.errorSaveFailed'))
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm(t('editWorklog.deleteConfirm', { issueKey: worklog.issueKey, timeSpent: worklog.timeSpent }))) {
      return
    }

    setBusy(true)
    setError(null)
    try {
      await api.deleteWorklog(worklog.issueKey, worklog.id)
      onDeleted()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('editWorklog.errorDeleteFailed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={t('editWorklog.title')} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
          <p>
            <strong>{t('editWorklog.issueLabel')}</strong> {worklog.issueKey} - {worklog.issueSummary}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">{t('editWorklog.dateLabel')}</span>
            <input
              type="date"
              value={values.date}
              onChange={(event) => setValues((current) => ({ ...current, date: event.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">{t('editWorklog.timeSpentLabel')}</span>
            <input
              value={values.timeSpent}
              onChange={(event) => setValues((current) => ({ ...current, timeSpent: event.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            {parsedSeconds > 0 && <p className="mt-1 text-xs text-slate-500">{t('addWorklog.convertedTo', { value: formatSecondsLong(parsedSeconds) })}</p>}
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">{t('editWorklog.commentLabel')}</span>
          <textarea
            rows={3}
            value={values.comment}
            onChange={(event) => setValues((current) => ({ ...current, comment: event.target.value }))}
            className="w-full rounded-xl border border-slate-300 px-3 py-2"
          />
        </label>
        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <div className="flex justify-between gap-2 pt-2">
          <button type="button" onClick={handleDelete} disabled={busy} className="rounded-xl border border-red-200 px-4 py-2 font-semibold text-red-700 hover:bg-red-50">
            {t('common.delete')}
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {busy && <Spinner />}
              {t('common.save')}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
