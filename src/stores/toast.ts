import { create } from 'zustand'

export type ToastKind = 'success' | 'error' | 'info'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastItem {
  id: number
  kind: ToastKind
  message: string
  action?: ToastAction
}

interface ToastState {
  toasts: ToastItem[]
  push: (kind: ToastKind, message: string, action?: ToastAction) => number
  dismiss: (id: number) => void
}

let seq = 1

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (kind, message, action) => {
    const id = seq++
    set((s) => ({ toasts: [...s.toasts, { id, kind, message, action }] }))
    const ttl = action ? 7000 : kind === 'error' ? 5000 : 3200
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), ttl)
    return id
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const toast = {
  success: (m: string, action?: ToastAction) => useToastStore.getState().push('success', m, action),
  error: (m: string, action?: ToastAction) => useToastStore.getState().push('error', m, action),
  info: (m: string, action?: ToastAction) => useToastStore.getState().push('info', m, action),
}
