import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PeriodKey } from '../lib/constants'

type Theme = 'dark' | 'light'

interface UiState {
  theme: Theme
  /** Selected dashboard period. */
  period: PeriodKey
  /** 'all' or a company id. */
  companyId: string
  /** Detailed vs minimized transaction cards. */
  detailed: boolean
  setTheme: (t: Theme) => void
  toggleTheme: () => void
  setPeriod: (p: PeriodKey) => void
  setCompany: (id: string) => void
  setDetailed: (v: boolean) => void
  toggleDetailed: () => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      period: 'month',
      companyId: 'all',
      detailed: false,
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
      setPeriod: (period) => set({ period }),
      setCompany: (companyId) => set({ companyId }),
      setDetailed: (detailed) => set({ detailed }),
      toggleDetailed: () => set({ detailed: !get().detailed }),
    }),
    { name: 'vikura-ui' },
  ),
)

/** Reflect the theme onto <html> so the CSS tokens switch. */
export function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0F1620' : '#F4F6FA')
}
