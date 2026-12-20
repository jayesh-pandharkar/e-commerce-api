import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const SHOPPING_FLOW = [
  {
    title: 'Create your account',
    description: 'Register as a customer with email validation and BCrypt password hashing.',
  },
  {
    title: 'Sign in with JWT',
    description: 'Receive a stateless Bearer token stored securely for authenticated API requests.',
  },
  {
    title: 'Browse products & cart',
    description: 'Explore categories, manage cart quantities, and verify stock before checkout.',
  },
  {
    title: 'Place & track orders',
    description: 'Convert your cart into persisted PostgreSQL orders with status tracking.',
  },
]

const FEATURES = [
  {
    title: 'JWT Authentication',
    description: 'Stateless Bearer token auth with automatic session restoration and expiry handling.',
  },
  {
    title: 'Role-Based Access',
    description: 'Separate USER and ADMIN capabilities enforced by Spring Security on every endpoint.',
  },
  {
    title: 'Cart & Order Flow',
    description: 'Server-side cart totals, stock validation, and transactional order placement.',
  },
  {
    title: 'REST API Architecture',
    description: 'Clean Spring Boot DTO contracts paired with a typed React + TypeScript frontend.',
  },
]

export function LandingPage() {
  const { isAuthenticated, isAdmin, email } = useAuth()

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <div className="hero__eyebrow">
              <span className="badge badge--accent">Spring Boot + React Storefront</span>
            </div>

            <h1 className="hero__title">
              Modern e-commerce built on a clean REST architecture.
            </h1>

            <p className="hero__subtitle">
              CommerceX pairs a Spring Boot, PostgreSQL, and JWT-secured backend with a
              fast, responsive React and TypeScript storefront.
            </p>

            <div className="hero__actions">
              {isAuthenticated ? (
                <>
                  <Link to="/products" className="btn btn-primary btn-lg">
                    Explore products
                  </Link>
                  <Link to="/orders" className="btn btn-secondary btn-lg">
                    View my orders
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="btn btn-accent btn-lg">
                      Admin console
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Create account
                  </Link>
                  <Link to="/login" className="btn btn-secondary btn-lg">
                    Log in
                  </Link>
                </>
              )}
            </div>

            {isAuthenticated && email && (
              <p className="field__hint" style={{ marginTop: 'var(--space-4)' }}>
                Signed in as <strong>{email}</strong>
                {isAdmin ? ' (Administrator)' : ''}
              </p>
            )}
          </div>

          <aside className="card hero__panel" aria-label="How CommerceX works">
            <h2 className="hero__panel-title">How it works</h2>
            <ol className="flow-list">
              {SHOPPING_FLOW.map((step, index) => (
                <li key={step.title} className="flow-item">
                  <span className="flow-item__num" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <div className="flow-item__title">{step.title}</div>
                    <div className="flow-item__desc">{step.description}</div>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section__header">
            <h2 className="section__title">Core architecture highlights</h2>
            <p className="section__subtitle">
              Designed for reliability, clear separation of concerns, and easy maintainability.
            </p>
          </div>

          <div className="feature-grid">
            {FEATURES.map((feature, index) => (
              <article key={feature.title} className="card feature-card">
                <div className="feature-card__icon" aria-hidden="true">
                  {index === 0 && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  )}
                  {index === 1 && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  )}
                  {index === 2 && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
                    </svg>
                  )}
                  {index === 3 && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="16 18 22 12 16 6" />
                      <polyline points="8 6 2 12 8 18" />
                    </svg>
                  )}
                </div>
                <h3 className="feature-card__title">{feature.title}</h3>
                <p className="feature-card__desc">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
