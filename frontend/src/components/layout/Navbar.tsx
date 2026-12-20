import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function getNavLinkClass({ isActive }: { isActive: boolean }): string {
  return isActive ? 'nav-link nav-link--active' : 'nav-link'
}

export function Navbar() {
  const { isAuthenticated, isAdmin, email, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  function handleLogout() {
    logout()
    closeMenu()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand__mark" aria-hidden="true">
            C
          </span>
          <span>
            Commerce<span className="brand__accent">X</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="navbar__desktop">
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end className={getNavLinkClass}>
              Home
            </NavLink>
            <NavLink to="/products" className={getNavLinkClass}>
              Products
            </NavLink>
            <NavLink to="/cart" className={getNavLinkClass}>
              Cart
            </NavLink>
            <NavLink to="/orders" className={getNavLinkClass}>
              Orders
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={getNavLinkClass}>
                Admin
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <div className="nav-user" title={email ?? undefined}>
                  <span className="nav-user__email">{email}</span>
                  {isAdmin && <span className="badge badge--accent">ADMIN</span>}
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile hamburger button */}
        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div className="navbar__mobile">
          <nav className="navbar__mobile-links" aria-label="Mobile navigation">
            <NavLink to="/" end className={getNavLinkClass} onClick={closeMenu}>
              Home
            </NavLink>
            <NavLink to="/products" className={getNavLinkClass} onClick={closeMenu}>
              Products
            </NavLink>
            <NavLink to="/cart" className={getNavLinkClass} onClick={closeMenu}>
              Cart
            </NavLink>
            <NavLink to="/orders" className={getNavLinkClass} onClick={closeMenu}>
              Orders
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={getNavLinkClass} onClick={closeMenu}>
                Admin
              </NavLink>
            )}
          </nav>

          <div className="navbar__mobile-actions">
            {isAuthenticated ? (
              <>
                <div className="nav-user">
                  <span className="nav-user__email">{email}</span>
                  {isAdmin && <span className="badge badge--accent">ADMIN</span>}
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-secondary btn-block"
                  onClick={closeMenu}
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-block"
                  onClick={closeMenu}
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
