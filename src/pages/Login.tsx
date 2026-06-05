import { useState } from 'react'
import { Eye, EyeOff, TrendingUp, ShieldCheck, Cloud } from 'lucide-react'
import { Logo, LogoMark } from '../components/Logo'
import { Field, Input } from '../components/ui/Field'
import { Button } from '../components/ui/Button'
import { signIn, signUp, resetPassword, authErrorMessage } from '../services/auth'
import { isFirebaseConfigured } from '../lib/firebaseConfig'
import { toast } from '../stores/toast'

type Mode = 'signin' | 'signup' | 'reset'

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

export function Login() {
  const [mode, setMode] = useState<Mode>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate(): boolean {
    const e: Record<string, string> = {}
    if (mode === 'signup' && !name.trim()) e.name = 'Please enter your name.'
    if (!isEmail(email)) e.email = 'Enter a valid email address.'
    if (mode !== 'reset' && password.length < 6) e.password = 'At least 6 characters.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    if (!validate()) return
    setBusy(true)
    try {
      if (mode === 'signin') await signIn(email, password)
      else if (mode === 'signup') {
        await signUp(name, email, password)
        toast.success('Account created. We also emailed you a verification link.')
      } else {
        await resetPassword(email)
        toast.success('Password reset email sent. Check your inbox.')
        setMode('signin')
      }
    } catch (err) {
      toast.error(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const title = mode === 'signin' ? 'Welcome back' : mode === 'signup' ? 'Create your account' : 'Reset password'
  const subtitle =
    mode === 'signin'
      ? 'Sign in to your Vikura workspace.'
      : mode === 'signup'
        ? 'Start tracking your companies’ money.'
        : 'We’ll email you a reset link.'

  return (
    <div className="min-h-dvh bg-bg lg:grid lg:grid-cols-2">
      {/* Brand panel (desktop) */}
      <div className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12"
        style={{ background: 'linear-gradient(135deg, #4C6FE0 0%, #2BA4A0 100%)' }}>
        <Logo size={34} className="[&_span]:text-white" />
        <div className="text-white">
          <h1 className="max-w-md text-4xl font-semibold leading-tight tracking-tight">
            Every rufiyaa, across every company — in one calm place.
          </h1>
          <div className="mt-8 space-y-4 text-white/90">
            <Feature icon={TrendingUp} title="Smart insights" text="Spot trends, spikes and runway automatically." />
            <Feature icon={ShieldCheck} title="Private & secure" text="Your data is locked to your account." />
            <Feature icon={Cloud} title="Backup to your Drive" text="Keep a copy in your own Google Drive." />
          </div>
        </div>
        <p className="text-sm text-white/70">© {new Date().getFullYear()} Vikura</p>
      </div>

      {/* Form */}
      <div className="flex min-h-dvh items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <LogoMark size={40} />
            <span className="text-2xl font-semibold tracking-tight">Vikura</span>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-text">{title}</h2>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>

          {!isFirebaseConfigured && (
            <div className="mt-4 rounded-xl border border-warning/40 bg-warning-soft px-3.5 py-3 text-sm text-text">
              Backend not connected yet. Add the Firebase config to enable sign-in.
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            {mode === 'signup' && (
              <Field label="Name" error={errors.name}>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </Field>
            )}
            <Field label="Email" error={errors.email}>
              <Input
                type="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </Field>
            {mode !== 'reset' && (
              <Field label="Password" error={errors.password}>
                <div className="relative">
                  <Input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center text-faint hover:text-text"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                  >
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </Field>
            )}

            {mode === 'signin' && (
              <div className="flex justify-end">
                <button type="button" onClick={() => setMode('reset')} className="text-sm font-medium text-brand hover:underline">
                  Forgot password?
                </button>
              </div>
            )}

            <Button type="submit" block size="lg" loading={busy}>
              {mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted">
            {mode === 'signin' ? (
              <>
                New here?{' '}
                <button onClick={() => { setMode('signup'); setErrors({}) }} className="font-semibold text-brand hover:underline">
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button onClick={() => { setMode('signin'); setErrors({}) }} className="font-semibold text-brand hover:underline">
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Feature({ icon: Icon, title, text }: { icon: typeof TrendingUp; title: string; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/15">
        <Icon size={18} />
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-white/80">{text}</p>
      </div>
    </div>
  )
}
