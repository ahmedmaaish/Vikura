import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { useToastStore, type ToastKind } from '../../stores/toast'

const icons: Record<ToastKind, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

const colors: Record<ToastKind, string> = {
  success: 'text-income',
  error: 'text-expense',
  info: 'text-brand',
}

export function Toaster() {
  const { toasts, dismiss } = useToastStore()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 pb-safe sm:bottom-auto sm:top-0 sm:items-end">
      {toasts.map((t) => {
        const Icon = icons[t.kind]
        return (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-[var(--shadow-pop)] animate-pop-in"
          >
            <Icon size={20} className={`mt-0.5 shrink-0 ${colors[t.kind]}`} />
            <p className="flex-1 text-sm text-text">{t.message}</p>
            {t.action && (
              <button
                onClick={() => {
                  t.action!.onClick()
                  dismiss(t.id)
                }}
                className="shrink-0 text-sm font-semibold text-brand hover:underline"
              >
                {t.action.label}
              </button>
            )}
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              className="shrink-0 text-faint hover:text-text"
            >
              <X size={16} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
