import { useState } from 'react'
import { MailCheck } from 'lucide-react'
import { Button } from './ui/Button'
import { useAuthStore } from '../stores/auth'
import { useDataStore } from '../stores/data'
import { resendVerification, reloadCurrentUser, logOut } from '../services/auth'
import { toast } from '../stores/toast'

/**
 * Shown when an invited user must verify their email before joining the shared
 * workspace. The owner of a brand-new workspace never sees this.
 */
export function VerifyEmail() {
  const user = useAuthStore((s) => s.user)
  const [checking, setChecking] = useState(false)
  const [resending, setResending] = useState(false)

  async function check() {
    setChecking(true)
    try {
      const fresh = await reloadCurrentUser()
      if (fresh?.emailVerified) {
        useAuthStore.getState().setUser(fresh)
        await useDataStore.getState().start(fresh)
      } else {
        toast.error('Not verified yet. Click the link in your email, then try again.')
      }
    } finally {
      setChecking(false)
    }
  }

  async function resend() {
    setResending(true)
    try {
      await resendVerification()
      toast.success('Verification email sent.')
    } catch {
      toast.error('Could not resend right now. Try again shortly.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-6">
      <div className="flex max-w-sm flex-col items-center gap-4 text-center">
        <div className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
          <MailCheck size={28} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-text">Verify your email</h2>
          <p className="mt-1.5 text-sm text-muted">
            To join your team’s workspace, confirm your email. We sent a link to{' '}
            <span className="font-medium text-text">{user?.email}</span>.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2">
          <Button block loading={checking} onClick={check}>
            I’ve verified — continue
          </Button>
          <Button block variant="secondary" loading={resending} onClick={resend}>
            Resend email
          </Button>
          <button onClick={() => logOut()} className="mt-1 text-sm text-faint hover:text-text">
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}
