import { useEffect, useState } from 'react'
import type { JiraApi } from '../api/jira'
import type { IssueSearchResult } from '../types/jira'

export function useIssueSearch(api: JiraApi | null, query: string) {
  const [issues, setIssues] = useState<IssueSearchResult[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!api || query.trim().length < 2) {
      return
    }

    const controller = new AbortController()
    const timeout = window.setTimeout(async () => {
      setLoading(true)
      try {
        const result = await api.searchIssues(query.trim())
        if (!controller.signal.aborted) {
          setIssues(result)
        }
      } catch {
        if (!controller.signal.aborted) {
          setIssues([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 250)

    return () => {
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [api, query])

  return { issues: !api || query.trim().length < 2 ? [] : issues, loading }
}
