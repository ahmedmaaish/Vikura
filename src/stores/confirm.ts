import { create } from 'zustand'

export interface ConfirmOptions {
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

interface ConfirmState {
  open: boolean
  options: ConfirmOptions | null
  resolve: ((ok: boolean) => void) | null
  ask: (options: ConfirmOptions) => Promise<boolean>
  respond: (ok: boolean) => void
}

export const useConfirmStore = create<ConfirmState>((set, get) => ({
  open: false,
  options: null,
  resolve: null,
  ask: (options) =>
    new Promise<boolean>((resolve) => {
      set({ open: true, options, resolve })
    }),
  respond: (ok) => {
    get().resolve?.(ok)
    set({ open: false, options: null, resolve: null })
  },
}))

/** Imperative helper: `if (await confirm({ title: '…' })) { … }` */
export const confirm = (options: ConfirmOptions) => useConfirmStore.getState().ask(options)
