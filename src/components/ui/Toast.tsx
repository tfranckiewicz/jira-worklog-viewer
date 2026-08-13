export interface ToastState {
  type: 'success' | 'error'
  message: string
}

interface ToastProps {
  toast: ToastState | null
  onDismiss: () => void
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) {
    return null
  }

  const tone = toast.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div className={`flex max-w-md items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${tone}`}>
        <p className="text-sm font-medium">{toast.message}</p>
        <button type="button" className="text-sm opacity-70 hover:opacity-100" onClick={onDismiss}>
          x
        </button>
      </div>
    </div>
  )
}
