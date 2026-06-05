import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ListChecks,
  BarChart3,
  Settings as SettingsIcon,
  Moon,
  Sun,
  LogOut,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react'
import { Logo, LogoMark } from './Logo'
import { cn } from '../lib/cn'
import { useUiStore } from '../stores/ui'
import { useAuthStore } from '../stores/auth'
import { logOut } from '../services/auth'
import { useEntryStore } from '../stores/entry'
import { EntryModalHost } from './EntryModalHost'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/ledger', label: 'Ledger', icon: ListChecks },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
]

export function AppShell({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useUiStore()
  const user = useAuthStore((s) => s.user)
  const openNew = useEntryStore((s) => s.openNew)

  return (
    <div className="min-h-dvh bg-bg">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface px-4 py-5 lg:flex">
        <div className="px-2">
          <Logo />
        </div>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map((n) => (
            <NavItem key={n.to} {...n} />
          ))}
        </nav>
        <div className="mt-4 space-y-1 border-t border-line pt-4">
          <button
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-text"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          <div className="flex items-center gap-3 rounded-xl px-3 py-2">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
              {(user?.displayName || user?.email || '?').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-text">{user?.displayName || 'You'}</p>
              <p className="truncate text-xs text-faint">{user?.email}</p>
            </div>
            <button onClick={() => logOut()} aria-label="Sign out" className="text-faint hover:text-expense">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="lg:pl-64">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-surface/85 px-4 py-3 backdrop-blur-md pt-safe lg:hidden">
          <div className="flex items-center gap-2.5">
            <LogoMark size={26} />
            <span className="text-lg font-semibold tracking-tight">Vikura</span>
          </div>
          <button onClick={toggleTheme} aria-label="Toggle theme" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </header>

        {/* Desktop action bar */}
        <div className="sticky top-0 z-20 hidden items-center justify-end gap-2 border-b border-line bg-bg/80 px-6 py-3 backdrop-blur-md lg:flex">
          <ActionButtons onIncome={() => openNew('income')} onExpense={() => openNew('expense')} />
        </div>

        <main className="mx-auto w-full max-w-6xl px-4 pb-44 pt-4 sm:px-6 lg:pb-12">{children}</main>
      </div>

      {/* Mobile bottom dock: hero actions + tab nav */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md pb-safe lg:hidden">
        <div className="mx-auto max-w-md px-4 pt-3">
          <ActionButtons onIncome={() => openNew('income')} onExpense={() => openNew('expense')} />
        </div>
        <nav className="mx-auto mt-2 grid max-w-md grid-cols-4">
          {NAV.map((n) => (
            <TabItem key={n.to} {...n} />
          ))}
        </nav>
      </div>

      <EntryModalHost />
    </div>
  )
}

function ActionButtons({ onIncome, onExpense }: { onIncome: () => void; onExpense: () => void }) {
  return (
    <div className="flex w-full gap-3 lg:w-auto">
      <button
        onClick={onIncome}
        className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-income px-5 font-semibold text-white shadow-sm transition active:scale-[0.98] hover:opacity-95 lg:flex-none"
      >
        <ArrowDownLeft size={18} /> Income
      </button>
      <button
        onClick={onExpense}
        className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-expense px-5 font-semibold text-white shadow-sm transition active:scale-[0.98] hover:opacity-95 lg:flex-none"
      >
        <ArrowUpRight size={18} /> Expense
      </button>
    </div>
  )
}

function NavItem({ to, label, icon: Icon, end }: (typeof NAV)[number]) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
          isActive ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-surface-2 hover:text-text',
        )
      }
    >
      <Icon size={19} />
      {label}
    </NavLink>
  )
}

function TabItem({ to, label, icon: Icon, end }: (typeof NAV)[number]) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
          isActive ? 'text-brand' : 'text-faint',
        )
      }
    >
      <Icon size={20} />
      {label}
    </NavLink>
  )
}
