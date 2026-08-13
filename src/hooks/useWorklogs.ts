import { useCallback, useMemo, useState } from 'react'
import type { JiraApi } from '../api/jira'
import type { Filters, TimesheetRow, Worklog } from '../types/jira'
import { jiraStartedToDateKey } from '../utils/dateUtils'
import { t } from '../lib/i18n'

export function useWorklogs(api: JiraApi | null) {
  const [worklogs, setWorklogs] = useState<Worklog[]>([])
  const [loading, setLoading] = useState(false)

  const loadWorklogs = useCallback(
    async (filters: Filters) => {
      if (!api) {
        return t('api.errorNoConnection')
      }

      setLoading(true)

      try {
        const result = await api.getWorklogs(filters.from, filters.to, filters.projectKeys)
        setWorklogs(result)
        return null
      } catch (err) {
        return err instanceof Error ? err.message : t('api.errorLoadWorklogsFailed')
      } finally {
        setLoading(false)
      }
    },
    [api],
  )

  const rows = useMemo(() => buildTimesheetRows(worklogs, api?.domain ?? ''), [worklogs, api])

  return {
    worklogs,
    rows,
    loading,
    loadWorklogs,
  }
}

function buildTimesheetRows(worklogs: Worklog[], domain: string): TimesheetRow[] {
  const rowsByIssue = new Map<string, TimesheetRow>()

  for (const worklog of worklogs) {
    const existing = rowsByIssue.get(worklog.issueKey)
    const dateKey = jiraStartedToDateKey(worklog.started)
    const row =
      existing ??
      ({
        issueKey: worklog.issueKey,
        issueSummary: worklog.issueSummary,
        issueUrl: `https://${domain}/browse/${worklog.issueKey}`,
        workLogTag: t('table.tagUnknown'),
        totalSeconds: 0,
        dailySeconds: {},
        worklogs: [],
      } satisfies TimesheetRow)

    row.totalSeconds += worklog.timeSpentSeconds
    row.dailySeconds[dateKey] = (row.dailySeconds[dateKey] ?? 0) + worklog.timeSpentSeconds
    row.worklogs.push(worklog)
    if (worklog.comment?.includes('KUP50')) {
      row.workLogTag = 'KUP50'
    }

    rowsByIssue.set(worklog.issueKey, row)
  }

  return [...rowsByIssue.values()].sort((a, b) => a.issueKey.localeCompare(b.issueKey))
}
