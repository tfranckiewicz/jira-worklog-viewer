import { t } from '../../lib/i18n'

export function Spinner() {
  return (
    <span
      aria-label={t('common.loading')}
      className="inline-block size-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600"
    />
  )
}
