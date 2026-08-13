import type {
  IssueSearchResult,
  JiraAuth,
  JiraIssue,
  JiraProject,
  JiraUser,
  JiraWorklog,
  JiraWorklogPage,
  Worklog,
  WorklogFormValues,
} from '../types/jira'
import { isDateInRange, jiraStartedToDateKey } from '../utils/dateUtils'
import { isExtensionPage } from '../lib/browserEnv'
import { t } from '../lib/i18n'

interface JiraSearchResponse {
  issues: JiraIssue[]
  nextPageToken?: string
}

interface JiraProjectSearchResponse {
  startAt: number
  maxResults: number
  total: number
  isLast?: boolean
  values: JiraProject[]
}

export class JiraApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export class JiraApi {
  private baseUrl: string
  private auth: JiraAuth

  constructor(auth: JiraAuth) {
    this.auth = auth
    this.baseUrl = getJiraApiBaseUrl(auth.domain)
  }

  get domain(): string {
    return this.auth.domain
  }

  async getCurrentUser(): Promise<JiraUser> {
    return this.request<JiraUser>('/myself')
  }

  async getProjects(): Promise<JiraProject[]> {
    const projects: JiraProject[] = []
    let startAt = 0
    const maxResults = 100

    while (true) {
      const params = new URLSearchParams({
        startAt: String(startAt),
        maxResults: String(maxResults),
        orderBy: 'key',
      })
      const response = await this.request<JiraProjectSearchResponse>(`/project/search?${params.toString()}`)
      projects.push(...(response.values ?? []))

      startAt = response.startAt + response.maxResults
      if (response.isLast || startAt >= response.total) {
        break
      }
    }

    return projects
  }

  async getWorklogs(from: string, to: string, projectKeys: string[]): Promise<Worklog[]> {
    const issues = await this.searchIssuesWithWorklogs(from, to, projectKeys)
    const currentUser = await this.getCurrentUser()
    const worklogs: Worklog[] = []

    for (const issue of issues) {
      const page = issue.fields.worklog
      let issueWorklogs = page?.worklogs ?? []

      if (page && page.total > issueWorklogs.length) {
        issueWorklogs = await this.getAllIssueWorklogs(issue.key)
      }

      for (const worklog of issueWorklogs) {
        const dateKey = jiraStartedToDateKey(worklog.started)

        if (worklog.author.accountId !== currentUser.accountId || !isDateInRange(dateKey, from, to)) {
          continue
        }

        worklogs.push(toWorklog(issue, worklog))
      }
    }

    return worklogs
  }

  async searchIssues(query: string): Promise<IssueSearchResult[]> {
    if (!query.trim()) {
      return []
    }

    const params = new URLSearchParams({
      query,
      currentProjectOnly: 'false',
    })
    const response = await this.request<{ sections?: Array<{ issues?: Array<{ id: string; key: string; summaryText?: string; summary?: string }> }> }>(
      `/issue/picker?${params.toString()}`,
    )

    return (
      response.sections
        ?.flatMap((section) => section.issues ?? [])
        .map((issue) => ({
          id: issue.id,
          key: issue.key,
          summary: issue.summaryText ?? issue.summary ?? '',
        })) ?? []
    )
  }

  async addWorklog(values: WorklogFormValues): Promise<void> {
    await this.request(`/issue/${encodeURIComponent(values.issueKey)}/worklog`, {
      method: 'POST',
      body: JSON.stringify(worklogPayload(values)),
    })
  }

  async updateWorklog(worklogId: string, values: WorklogFormValues): Promise<void> {
    await this.request(`/issue/${encodeURIComponent(values.issueKey)}/worklog/${encodeURIComponent(worklogId)}`, {
      method: 'PUT',
      body: JSON.stringify(worklogPayload(values)),
    })
  }

  async deleteWorklog(issueKey: string, worklogId: string): Promise<void> {
    await this.request(`/issue/${encodeURIComponent(issueKey)}/worklog/${encodeURIComponent(worklogId)}`, {
      method: 'DELETE',
    })
  }

  private async searchIssuesWithWorklogs(from: string, to: string, projectKeys: string[]): Promise<JiraIssue[]> {
    const issues: JiraIssue[] = []
    let nextPageToken: string | undefined
    const maxResults = 100
    const projectJql = projectKeys.length ? ` AND project in (${projectKeys.map((key) => `"${key}"`).join(',')})` : ''
    const jql = `worklogAuthor = currentUser() AND worklogDate >= "${from}" AND worklogDate <= "${to}"${projectJql} ORDER BY updated DESC`

    while (true) {
      const params = new URLSearchParams({
        jql,
        maxResults: String(maxResults),
      })

      for (const field of ['summary', 'worklog', 'issuetype', 'project', 'status']) {
        params.append('fields', field)
      }

      if (nextPageToken) {
        params.set('nextPageToken', nextPageToken)
      }

      const response = await this.request<JiraSearchResponse>(`/search/jql?${params.toString()}`)
      issues.push(...response.issues)

      if (!response.nextPageToken) {
        break
      }

      nextPageToken = response.nextPageToken
    }

    return issues
  }

  private async getAllIssueWorklogs(issueKey: string, startAt = 0): Promise<JiraWorklog[]> {
    const worklogs: JiraWorklog[] = []
    const maxResults = 100
    let nextStartAt = startAt

    while (true) {
      const params = new URLSearchParams({
        startAt: String(nextStartAt),
        maxResults: String(maxResults),
      })
      const response = await this.request<JiraWorklogPage>(`/issue/${encodeURIComponent(issueKey)}/worklog?${params.toString()}`)
      worklogs.push(...response.worklogs)

      nextStartAt = response.startAt + response.maxResults
      if (nextStartAt >= response.total) {
        break
      }
    }

    return worklogs
  }

  private async request<T = void>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers)
    headers.set('Accept', 'application/json')
    headers.set('Content-Type', 'application/json')
    headers.set('X-Atlassian-Token', 'no-check')

    if (this.auth.authHeader) {
      headers.set('Authorization', this.auth.authHeader)
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      credentials: this.auth.mode === 'browserSession' ? 'include' : 'same-origin',
      headers,
    })

    if (!response.ok) {
      throw new JiraApiError(await getErrorMessage(response), response.status)
    }

    if (response.status === 204) {
      return undefined as T
    }

    return response.json() as Promise<T>
  }
}

export function createJiraApi(auth: JiraAuth): JiraApi {
  return new JiraApi(auth)
}

function getJiraApiBaseUrl(domain: string): string {
  if (isExtensionPage()) {
    return `https://${domain}/rest/api/3`
  }

  if (import.meta.env.DEV) {
    return `/jira-proxy/${encodeURIComponent(domain)}/rest/api/3`
  }

  return `https://${domain}/rest/api/3`
}

function toWorklog(issue: JiraIssue, worklog: JiraWorklog): Worklog {
  return {
    id: worklog.id,
    issueId: issue.id,
    issueKey: issue.key,
    issueSummary: issue.fields.summary,
    started: worklog.started,
    timeSpent: worklog.timeSpent,
    timeSpentSeconds: worklog.timeSpentSeconds,
    comment: extractCommentText(worklog.comment),
    author: worklog.author,
  }
}

function worklogPayload(values: WorklogFormValues) {
  return {
    started: `${values.date}T09:00:00.000${getTimezoneOffset()}`,
    timeSpent: values.timeSpent,
    comment: {
      type: 'doc',
      version: 1,
      content: [
        {
          type: 'paragraph',
          content: values.comment.trim()
            ? [
                {
                  type: 'text',
                  text: values.comment.trim(),
                },
              ]
            : [],
        },
      ],
    },
  }
}

function extractCommentText(comment: unknown): string | null {
  if (!comment) {
    return null
  }

  if (typeof comment === 'string') {
    return comment
  }

  if (typeof comment !== 'object') {
    return null
  }

  const texts: string[] = []
  walkComment(comment, texts)
  return texts.join(' ').trim() || null
}

function walkComment(value: unknown, texts: string[]): void {
  if (!value || typeof value !== 'object') {
    return
  }

  if ('text' in value && typeof value.text === 'string') {
    texts.push(value.text)
  }

  if ('content' in value && Array.isArray(value.content)) {
    value.content.forEach((item) => walkComment(item, texts))
  }
}

async function getErrorMessage(response: Response): Promise<string> {
  if (response.status === 401) {
    return t('api.errorUnauthorized')
  }

  if (response.status === 404) {
    return t('api.errorNotFound')
  }

  try {
    const body = (await response.json()) as { errorMessages?: string[]; message?: string }
    return body.errorMessages?.join(' ') || body.message || t('api.errorGeneric', { status: response.status })
  } catch {
    return t('api.errorGeneric', { status: response.status })
  }
}

function getTimezoneOffset(): string {
  const offset = -new Date().getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const absolute = Math.abs(offset)
  const hours = String(Math.floor(absolute / 60)).padStart(2, '0')
  const minutes = String(absolute % 60).padStart(2, '0')
  return `${sign}${hours}${minutes}`
}
