import { Link } from 'react-router-dom'

interface PlaceholderPageProps {
  badge: string
  title: string
  description: string
  actionLabel?: string
  actionTo?: string
  role?: 'status' | 'alert'
}

export function PlaceholderPage({
  badge,
  title,
  description,
  actionLabel = 'Back to home',
  actionTo = '/',
  role,
}: PlaceholderPageProps) {
  return (
    <section className="state-section">
      <div className="card state-card" role={role}>
        <span className="badge badge--neutral">{badge}</span>
        <h1 className="state-card__title">{title}</h1>
        <p className="state-card__desc">{description}</p>
        <div className="state-card__actions">
          <Link to={actionTo} className="btn btn-primary">
            {actionLabel}
          </Link>
        </div>
      </div>
    </section>
  )
}
