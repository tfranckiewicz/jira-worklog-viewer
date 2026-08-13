import { useCallback, useEffect, useMemo, useState } from 'react'
import { createJiraApi } from '../api/jira'
import type { JiraAuth } from '../types/jira'
import { isExtensionPage } from '../lib/browserEnv'
import { t } from '../lib/i18n'

const STORAGE_KEY = 'jira_auth'
const SESSION_MS = 8 * 60 * 60 * 1000

type StoredAuth = JiraAuth

export function useJiraAuth() {
  const [auth, setAuth] = useState<JiraAuth | null>(() => readAuth())
  const [activeJiraDomain, setActiveJiraDomain] = useState<string | null>(null)
  const api = useMemo(() => (auth ? createJiraApi(auth) : null), [auth])

  useEffect(() => {
    getOpenJiraTabDomain().then(setActiveJiraDomain).catch(() => setActiveJiraDomain(null))
  }, [])

  const login = useCallback(async (domain: string, email: string, token: string) => {
    const cleanDomain = normalizeDomain(domain)
    const candidate: JiraAuth = {
      mode: 'apiToken',
      domain: cleanDomain,
      email: email.trim(),
      authHeader: `Basic ${btoa(`${email.trim()}:${token}`)}`,
      expiresAt: Date.now() + SESSION_MS,
    }

    await createJiraApi(candidate).getCurrentUser()
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(candidate))
    setAuth(candidate)
  }, [])

  const loginWithBrowserSession = useCallback(async (domain: string) => {
    const cleanDomain = normalizeDomain(domain)
    const candidate: JiraAuth = {
      mode: 'browserSession',
      domain: cleanDomain,
      email: t('auth.browserSessionPlaceholder'),
      expiresAt: Date.now() + SESSION_MS,
    }
    const user = await createJiraApi(candidate).getCurrentUser()
    const authenticated: JiraAuth = {
      ...candidate,
      email: user.emailAddress ?? user.displayName,
    }

    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(authenticated))
    setAuth(authenticated)
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY)
    setAuth(null)
  }, [])

  return {
    auth,
    api,
    isAuthenticated: Boolean(auth),
    isChromeExtension: isRunningAsExtension(),
    activeJiraDomain,
    login,
    loginWithBrowserSession,
    logout,
  }
}

function readAuth(): JiraAuth | null {
  const raw = sessionStorage.getItem(STORAGE_KEY)

  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as StoredAuth
    const normalized: JiraAuth = {
      ...parsed,
      mode: parsed.mode ?? 'apiToken',
    }

    if (!normalized.domain || normalized.expiresAt < Date.now() || (normalized.mode === 'apiToken' && !normalized.authHeader)) {
      sessionStorage.removeItem(STORAGE_KEY)
      return null
    }
    return normalized
  } catch {
    sessionStorage.removeItem(STORAGE_KEY)
    return null
  }
}

function normalizeDomain(domain: string): string {
  return domain
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
}

interface ChromeLike {
  tabs?: {
    query: (queryInfo: { url?: string }, callback: (tabs: Array<{ url?: string; active?: boolean }>) => void) => void
  }
  runtime?: {
    id?: string
  }
}

function getChrome(): ChromeLike | undefined {
  return (globalThis as typeof globalThis & { chrome?: ChromeLike }).chrome
}

function isRunningAsExtension(): boolean {
  return Boolean(getChrome()?.runtime?.id) && isExtensionPage()
}

/**
 * Looks for any open tab on *.atlassian.net — not just the "active" one —
 * so the domain field can be pre-filled and the "use browser session" button
 * offered, whether this page is the popup or the "open in tab" full view.
 *
 * This deliberately queries by URL pattern instead of {active:true}: Chrome
 * and Firefox both grant tabs.query() visibility into a tab's url/title for
 * any tab matching a pattern the extension already has host_permissions for
 * (here, https://*.atlassian.net/*), with no need for "activeTab" or "tabs".
 * Querying {active:true} instead would, in the "open in tab" view, just
 * return this extension's own tab — never the user's Jira tab.
 */
async function getOpenJiraTabDomain(): Promise<string | null> {
  const chromeApi = getChrome()

  if (!chromeApi?.tabs?.query) {
    return null
  }

  return new Promise((resolve) => {
    chromeApi.tabs?.query({ url: 'https://*.atlassian.net/*' }, (tabs) => {
      const match = [...tabs].sort((a, b) => (b.active ? 1 : 0) - (a.active ? 1 : 0))[0]

      if (!match?.url) {
        resolve(null)
        return
      }

      try {
        resolve(new URL(match.url).hostname)
      } catch {
        resolve(null)
      }
    })
  })
}
