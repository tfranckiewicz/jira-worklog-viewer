import type { DatePreset } from '../lib/dateRangePresets'

export type PeriodGrouping = 'day' | 'week' | 'month'
export type TimeFormat = 'hours' | 'days'

export interface JiraAuth {
  mode: 'apiToken' | 'browserSession'
  domain: string
  email: string
  authHeader?: string
  expiresAt: number
}

export interface JiraUser {
  accountId: string
  displayName: string
  emailAddress?: string
}

export interface JiraProject {
  id: string
  key: string
  name: string
}

export interface Worklog {
  id: string
  issueId: string
  issueKey: string
  issueSummary: string
  started: string
  timeSpent: string
  timeSpentSeconds: number
  comment: string | null
  author: JiraUser
}

export interface TimesheetRow {
  issueKey: string
  issueSummary: string
  issueUrl: string
  workLogTag: 'KUP50' | string
  totalSeconds: number
  dailySeconds: Record<string, number>
  worklogs: Worklog[]
}

export interface IssueSearchResult {
  id: string
  key: string
  summary: string
}

export interface WorklogFormValues {
  issueKey: string
  date: string
  timeSpent: string
  comment: string
}

export interface Filters {
  from: string
  to: string
  projectKeys: string[]
  grouping: PeriodGrouping
  timeFormat: TimeFormat
  datePreset?: DatePreset
}

export interface PeriodColumn {
  key: string
  label: string
  start: string
  end: string
  isWeekend: boolean
  isToday: boolean
}

export interface JiraIssue {
  id: string
  key: string
  fields: {
    summary: string
    worklog?: JiraWorklogPage
  }
}

export interface JiraWorklogPage {
  startAt: number
  maxResults: number
  total: number
  worklogs: JiraWorklog[]
}

export interface JiraWorklog {
  id: string
  issueId: string
  started: string
  timeSpent: string
  timeSpentSeconds: number
  comment?: unknown
  author: JiraUser
}
