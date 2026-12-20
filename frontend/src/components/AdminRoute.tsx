import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface AdminRouteProps {
  children?: ReactNode
  /** Optional custom view shown to authenticated non-ADMIN users. */
  fallback?: ReactNode
}

/**
 * Restricts routes to users whose decoded JWT role is ADMIN.
 * Note: This is a UX guard only — the Spring Boot backend enforces real
 * authorization via @PreAuthorize("hasRole('ADMIN')") on every admin endpoint.
 */
export function AdminRoute({ children, fallback }: AdminRouteProps) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div role="status" aria-live="polite">
        Checking authentication...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!isAdmin) {
    if (fallback !== undefined) {
      return <>{fallback}</>
    }

    return (
      <div role="alert">
        <h2>Access Denied</h2>
        <p>You do not have administrator permission to view this page.</p>
      </div>
    )
  }

  return children ? <>{children}</> : <Outlet />
}
