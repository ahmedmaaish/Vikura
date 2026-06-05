import { useEffect } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './lib/firebase'
import { useAuthStore } from './stores/auth'
import { useDataStore } from './stores/data'
import { useUiStore, applyTheme } from './stores/ui'
import { Toaster } from './components/ui/Toaster'
import { ConfirmHost } from './components/ui/ConfirmHost'
import { Splash } from './components/Splash'
import { Login } from './pages/Login'
import { AppShell } from './components/AppShell'
import { Dashboard } from './pages/Dashboard'
import { Ledger } from './pages/Ledger'
import { Reports } from './pages/Reports'
import { Settings } from './pages/Settings'
import { WorkspaceGate } from './components/WorkspaceGate'

export default function App() {
  const { user, ready, setUser, setReady } = useAuthStore()
  const theme = useUiStore((s) => s.theme)

  // Keep <html> in sync with the chosen theme.
  useEffect(() => applyTheme(theme), [theme])

  // Single source of truth for auth state; drives the data store lifecycle.
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u)
      setReady(true)
      if (u) void useDataStore.getState().start(u)
      else useDataStore.getState().stop()
    })
  }, [setUser, setReady])

  return (
    <HashRouter>
      {!ready ? (
        <Splash />
      ) : !user ? (
        <Login />
      ) : (
        <WorkspaceGate>
          <AppShell>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/ledger" element={<Ledger />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        </WorkspaceGate>
      )}
      <Toaster />
      <ConfirmHost />
    </HashRouter>
  )
}
