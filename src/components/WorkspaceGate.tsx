import type { ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { useDataStore } from '../stores/data'
import { useAuthStore } from '../stores/auth'
import { logOut } from '../services/auth'
import { Splash } from './Splash'
import { VerifyEmail } from './VerifyEmail'
import { Button } from './ui/Button'

export function WorkspaceGate({ children }: { children: ReactNode }) {
  const status = useDataStore((s) => s.status)
  const error = useDataStore((s) => s.error)
  const user = useAuthStore((s) => s.user)

  if (status === 'needs-verification') return <VerifyEmail />

  if (status === 'error') {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg px-6">
        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
          <AlertCircle size={40} className="text-expense" />
          <div>
            <h2 className="text-lg font-semibold text-text">Couldn’t load your data</h2>
            <p className="mt-1 text-sm text-muted">{error}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => logOut()}>
              Sign out
            </Button>
            <Button onClick={() => user && useDataStore.getState().start(user)}>Try again</Button>
          </div>
        </div>
      </div>
    )
  }

  if (status !== 'ready') return <Splash label="Loading your workspace…" />

  return <>{children}</>
}
