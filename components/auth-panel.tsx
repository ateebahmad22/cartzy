'use client'

import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { useAuth, type AuthMode } from '@/components/auth-provider'
import { INPUT_CLASS, BTN_DARK, FOCUS_RING } from '@/lib/ui'
import { sanitizeNextPath } from '@/lib/navigation'
import { cn } from '@/lib/utils'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function AuthPanel({
  initialMode,
  next,
  onSuccess,
  compact = false,
}: {
  initialMode: AuthMode
  next?: string | null
  onSuccess?: (mode: AuthMode) => void
  compact?: boolean
}) {
  const router = useRouter()
  const { refreshSession } = useAuth()
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const loginTabRef = useRef<HTMLButtonElement>(null)
  const signupTabRef = useRef<HTMLButtonElement>(null)

  function switchMode(nextMode: AuthMode) {
    if (nextMode === mode) return
    setMode(nextMode)
    setError(null)
    setPassword('')
    setShowPassword(false)
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const nextMode: AuthMode = mode === 'login' ? 'signup' : 'login'
    switchMode(nextMode)
    const target = nextMode === 'login' ? loginTabRef.current : signupTabRef.current
    target?.focus()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()

    if (mode === 'signup' && cleanName.length < 2) {
      setError('Enter your full name.')
      return
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError('Enter a valid email address.')
      return
    }
    if (mode === 'signup' && password.length < 8) {
      setError('Use at least 8 characters for your password.')
      return
    }
    if (mode === 'login' && password.length < 1) {
      setError('Enter your password.')
      return
    }

    setPending(true)
    setError(null)

    try {
      const endpoint = mode === 'login' ? 'sign-in/email' : 'sign-up/email'
      const payload =
        mode === 'login'
          ? { email: cleanEmail, password }
          : { name: cleanName, email: cleanEmail, password }

      const response = await fetch(`/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'same-origin',
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setError(
          data && typeof data.message === 'string'
            ? data.message
            : 'Something went wrong. Please try again.',
        )
        return
      }

      await refreshSession()
      onSuccess?.(mode)

      const destination = sanitizeNextPath(next)
      if (destination) {
        router.push(destination)
      } else if (onSuccess) {
        router.refresh()
      } else {
        router.push('/')
      }
    } catch (requestError) {
      console.error('[cartzy] Auth request failed', requestError)
      setError('We could not reach the sign-in service. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  const headingId = compact ? 'auth-panel-heading' : 'auth-panel-heading'
  const title = mode === 'login' ? 'Welcome back' : 'Create your account'
  const subtitle =
    mode === 'login'
      ? 'Sign in to check out faster and see your orders.'
      : 'Save your cart, check out faster and track every order.'

  return (
    <div className={cn(compact ? '' : 'mt-6')}>
      <div
        role="tablist"
        aria-label="Account access"
        className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1"
      >
        <button
          ref={loginTabRef}
          type="button"
          role="tab"
          id="auth-tab-login"
          aria-selected={mode === 'login'}
          aria-controls="auth-panel"
          tabIndex={mode === 'login' ? 0 : -1}
          onClick={() => switchMode('login')}
          onKeyDown={handleTabKeyDown}
          className={cn(
            'h-10 rounded-lg text-sm font-bold transition',
            FOCUS_RING,
            mode === 'login'
              ? 'bg-card text-ink shadow-sm'
              : 'text-muted-foreground hover:text-ink',
          )}
        >
          Login
        </button>
        <button
          ref={signupTabRef}
          type="button"
          role="tab"
          id="auth-tab-signup"
          aria-selected={mode === 'signup'}
          aria-controls="auth-panel"
          tabIndex={mode === 'signup' ? 0 : -1}
          onClick={() => switchMode('signup')}
          onKeyDown={handleTabKeyDown}
          className={cn(
            'h-10 rounded-lg text-sm font-bold transition',
            FOCUS_RING,
            mode === 'signup'
              ? 'bg-card text-ink shadow-sm'
              : 'text-muted-foreground hover:text-ink',
          )}
        >
          Sign up
        </button>
      </div>

      <div
        id="auth-panel"
        role="tabpanel"
        aria-labelledby={mode === 'login' ? 'auth-tab-login' : 'auth-tab-signup'}
        className="mt-5"
      >
        <div className="mb-4">
          <h3 id={headingId} className="text-lg font-extrabold tracking-tight text-ink">
            {title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-sm font-semibold text-ink">
                Full name
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  if (error) setError(null)
                }}
                placeholder="Alex Morgan"
                aria-invalid={error && name.trim().length < 2 ? true : undefined}
                className={INPUT_CLASS}
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-sm font-semibold text-ink">
              Email address
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (error) setError(null)
              }}
              placeholder="you@example.com"
              aria-invalid={error && !EMAIL_PATTERN.test(email.trim()) ? true : undefined}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-sm font-semibold text-ink">
              Password
            </label>
            <div className="relative">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={mode === 'signup' ? 8 : undefined}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  if (error) setError(null)
                }}
                placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
                aria-describedby={mode === 'signup' ? 'auth-password-hint' : undefined}
                className={cn(INPUT_CLASS, 'pr-12')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                {showPassword ? (
                  <EyeOff className="size-[18px]" aria-hidden="true" />
                ) : (
                  <Eye className="size-[18px]" aria-hidden="true" />
                )}
              </button>
            </div>
            {mode === 'signup' && (
              <p id="auth-password-hint" className="mt-1.5 text-xs text-muted-foreground">
                Use 8 or more characters.
              </p>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm font-medium text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" disabled={pending} className={cn(BTN_DARK, 'w-full')}>
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {pending
              ? mode === 'login'
                ? 'Signing in…'
                : 'Creating account…'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3.5" aria-hidden="true" />
          Secured by Neon Auth. We never store your password.
        </p>
      </div>
    </div>
  )
}
