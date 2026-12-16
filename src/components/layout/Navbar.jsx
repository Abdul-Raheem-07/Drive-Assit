import { useState } from 'react'
import { CarFront, Menu, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import Button from '../common/Button'
import Container from '../common/Container'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Spare parts', to: '/parts' },
  { label: 'Services', to: '/services' },
  { label: 'Compare cars', to: '/compare' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <Container className="nav-container">
        <Link className="brand" to="/" aria-label="Drive Assist home" onClick={closeMenu}>
          <span className="brand-mark"><CarFront size={22} strokeWidth={2.2} aria-hidden="true" /></span>
          <span>drive<span className="brand-accent">assist</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(({ label, to }) => (
            <NavLink key={to} end={to === '/'} to={to} className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          <Link className="login-link" to="/login">Log in</Link>
          <Button to="/register" className="nav-register">Create account</Button>
        </div>
        <button
          className="icon-button mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </Container>
      <nav id="mobile-navigation" className={`mobile-nav${menuOpen ? ' mobile-nav-open' : ''}`} aria-label="Mobile navigation" hidden={!menuOpen}>
        <Container className="mobile-nav-inner">
          {links.map(({ label, to }) => (
            <NavLink key={to} end={to === '/'} to={to} className={({ isActive }) => `mobile-nav-link${isActive ? ' nav-link-active' : ''}`} onClick={closeMenu}>
              {label}
            </NavLink>
          ))}
          <Link className="mobile-nav-link" to="/login" onClick={closeMenu}>Log in</Link>
          <Button to="/register" onClick={closeMenu}>Create account</Button>
        </Container>
      </nav>
    </header>
  )
}