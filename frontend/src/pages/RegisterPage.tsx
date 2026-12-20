import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { useAuth } from '../context/AuthContext'

interface RegisterFieldErrors {
  name?: string
  email?: string
  password?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Matches backend RegisterRequest constraints:
 * - name: @NotBlank, @Size(max = 100)
 * - email: @NotBlank, @Email
 * - password: @NotBlank, @Size(min = 8, max = 100)
 */
function validateRegistration(
  name: string,
  email: string,
  password: string,
): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {}
  const trimmedName = name.trim()
  const trimmedEmail = email.trim()

  if (!trimmedName) {
    errors.name = 'Name is required.'
  } else if (trimmedName.length > 100) {
    errors.name = 'Name must not exceed 100 characters.'
  }

  if (!trimmedEmail) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!password.trim()) {
    errors.password = 'Password is required.'
  } else if (password.length < 8 || password.length > 100) {
    errors.password = 'Password must be between 8 and 100 characters.'
  }

  return errors
}

export function RegisterPage() {
  const { register, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const errors = validateRegistration(name, email, password)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    const trimmedEmail = email.trim()
    setSubmitting(true)
    try {
      await register({
        name: name.trim(),
        email: trimmedEmail,
        password,
      })

      // Do not auto-login; redirect to /login with a confirmation message.
      navigate('/login', {
        replace: true,
        state: {
          registeredEmail: trimmedEmail,
          registrationSuccess:
            'Account created successfully. Please log in with your new credentials.',
        },
      })
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
      } else if (err instanceof Error) {
        setFormError(err.message)
      } else {
        setFormError('Unable to create your account. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-section">
      <div className="card auth-card">
        <div className="auth-card__header">
          <h1 className="auth-card__title">Create an account</h1>
          <p className="auth-card__subtitle">
            Register as a CommerceX customer to browse products and place orders.
          </p>
        </div>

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
            <label htmlFor="register-name" className="field__label">
              Full name
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={100}
              className={fieldErrors.name ? 'input input--invalid' : 'input'}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (fieldErrors.name) {
                  setFieldErrors((prev) => ({ ...prev, name: undefined }))
                }
              }}
              placeholder="Your name"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
            />
            {fieldErrors.name && (
              <span id="register-name-error" className="field__error">
                {fieldErrors.name}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="register-email" className="field__label">
              Email address
            </label>
            <input
              id="register-email"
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
              aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
            />
            {fieldErrors.email && (
              <span id="register-email-error" className="field__error">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="register-password" className="field__label">
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              maxLength={100}
              className={fieldErrors.password ? 'input input--invalid' : 'input'}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              placeholder="At least 8 characters"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'register-password-error' : 'register-password-hint'
              }
            />
            {fieldErrors.password ? (
              <span id="register-password-error" className="field__error">
                {fieldErrors.password}
              </span>
            ) : (
              <span id="register-password-hint" className="field__hint">
                Must be between 8 and 100 characters.
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting || isLoading}
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div className="auth-card__footer">
          Already have an account?{' '}
          <Link to="/login" className="text-link">
            Log in
          </Link>
        </div>
      </div>
    </section>
  )
}
