import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="state-section">
      <div className="card state-card">
        <span className="badge badge--neutral">404</span>
        <h1 className="state-card__title">Page not found</h1>
        <p className="state-card__desc">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="state-card__actions">
          <Link to="/" className="btn btn-primary">
            Return home
          </Link>
          <Link to="/login" className="btn btn-secondary">
            Go to login
          </Link>
        </div>
      </div>
    </section>
  )
}
