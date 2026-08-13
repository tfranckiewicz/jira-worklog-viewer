import { useState } from 'react'
import { Spinner } from './ui/Spinner'
import { t } from '../lib/i18n'

interface LoginFormProps {
  onLogin: (domain: string, email: string, token: string) => Promise<void>
  onBrowserSessionLogin: (domain: string) => Promise<void>
  activeJiraDomain: string | null
  isChromeExtension: boolean
}

export function LoginForm({ onLogin, onBrowserSessionLogin, activeJiraDomain, isChromeExtension }: LoginFormProps) {
  const [domainOverride, setDomainOverride] = useState('')
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sessionLoading, setSessionLoading] = useState(false)
  const domain = domainOverride || activeJiraDomain || ''

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await onLogin(domain, email, token)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('login.errorGeneric'))
    } finally {
      setLoading(false)
    }
  }

  async function handleBrowserSessionLogin() {
    setSessionLoading(true)
    setError(null)

    try {
      await onBrowserSessionLogin(domain)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('login.errorBrowserSession'))
    } finally {
      setSessionLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-100 px-4 py-10">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Jira Worklog Viewer</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">{t('login.heading')}</h1>
          <p className="mt-2 text-sm text-slate-600">
            {isChromeExtension ? t('login.subtitleExtension') : t('login.subtitleWeb')}
          </p>
        </div>

        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-medium text-slate-700">{t('login.domainLabel')}</span>
          <input
            required
            value={domain}
            onChange={(event) => setDomainOverride(event.target.value)}
            placeholder={t('login.domainPlaceholder')}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-blue-100 transition focus:border-blue-500 focus:ring-4"
          />
        </label>

        {isChromeExtension && (
          <div className="mb-6 rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-900">{t('login.browserSessionTitle')}</p>
            <p className="mt-1 text-sm text-blue-800">
              {activeJiraDomain ? t('login.detectedTab', { domain: activeJiraDomain }) : t('login.openJiraHint')}
            </p>
            <button
              type="button"
              onClick={handleBrowserSessionLogin}
              disabled={sessionLoading}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sessionLoading && <Spinner />}
              {t('login.useBrowserSession')}
            </button>
          </div>
        )}

        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-medium text-slate-700">{t('login.emailLabel')}</span>
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={t('login.emailPlaceholder')}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-blue-100 transition focus:border-blue-500 focus:ring-4"
          />
        </label>

        <label className="mb-6 block">
          <span className="mb-1 block text-sm font-medium text-slate-700">{t('login.apiTokenLabel')}</span>
          <input
            required
            type="password"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            placeholder={t('login.apiTokenPlaceholder')}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-blue-100 transition focus:border-blue-500 focus:ring-4"
          />
        </label>

        {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Spinner />}
          {t('login.connect')}
        </button>
      </form>
    </main>
  )
}
