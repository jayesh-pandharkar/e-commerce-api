import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { useAuth } from '../context/AuthContext'

interface LocationFrom {
  pathname: string
  search?: string
  hash?: string
}

interface LoginLocationState {
  from?: LocationFrom
  registeredEmail?: string
  registrationSuccess?: string
}

interface LoginFieldErrors {
  email?: string
  password?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function resolveRedirectTarget(state: LoginLocationState | null): string {
  const from = state?.from
  if (!from || !from.pathname || from.pathname === '/login' || from.pathname === '/register') {
    return '/'
  }
  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
}

/** Matches backend LoginRequest constraints (@NotEmpty + @Email on email, @NotBlank on password). */
function validateLogin(email: string, password: string): LoginFieldErrors {
  const errors: LoginFieldErrors = {}
  const trimmedEmail = email.trim()

  if (!trimmedEmail) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!password.trim()) {
    errors.password = 'Password is required.'
  }

  return errors
}

export function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const locationState = (location.state as LoginLocationState | null) ?? null
  const redirectTarget = resolveRedirectTarget(locationState)

  const [email, setEmail] = useState(locationState?.registeredEmail ?? '')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!isLoading && isAuthenticated) {
    return <Navigate to={redirectTarget} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const errors = validateLogin(email, password)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await login({
        email: email.trim(),
        password,
      })
      navigate(redirectTarget, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
      } else if (err instanceof Error) {
        setFormError(err.message)
      } else {
        setFormError('Unable to sign in. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-section">
      <div className="card auth-card">
        <div className="auth-card__header">
          <h1 className="auth-card__title">Log in to CommerceX</h1>
          <p className="auth-card__subtitle">
            Enter your account credentials to continue.
          </p>
        </div>

        {locationState?.registrationSuccess && (
          <div
            className="alert alert--success"
            role="status"
            style={{ marginBottom: 'var(--space-4)' }}
          >
            {locationState.registrationSuccess}
          </div>
        )}

        {locationState?.from && !locationState.registrationSuccess && (
          <div
            className="alert alert--info"
            role="status"
            style={{ marginBottom: 'var(--space-4)' }}
          >
            Please log in to access <strong>{locationState.from.pathname}</strong>.
          </div>
        )}

        {formError && (
          <div
            className="alert alert--error"
            role="alert"
            style={{ marginBottom: 'var(--space-4)' }}
          >
            {formError}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="login-email" className="field__label">
              Email address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              className={fieldErrors.email ? 'input input--invalid' : 'input'}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }))
                }
              }}
              placeholder="you@example.com"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
            />
            {fieldErrors.email && (
              <span id="login-email-error" className="field__error">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="login-password" className="field__label">
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              className={fieldErrors.password ? 'input input--invalid' : 'input'}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              placeholder="Enter your password"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
            />
            {fieldErrors.password && (
              <span id="login-password-error" className="field__error">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting || isLoading}
          >
            {submitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <div className="auth-card__footer">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-link">
            Create account
          </Link>
        </div>
      </div>
    </section>
  )
}
