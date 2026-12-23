import { useState } from 'react'
import { Bell, CarFront, Menu, ShoppingCart, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import Button from '../common/Button'
import Container from '../common/Container'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import LogoutButton from '../auth/LogoutButton'
import { useNotifications } from '../../features/notifications/context/NotificationsContext'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Spare parts', to: '/parts' },
  { label: 'My orders', to: '/my-orders' },
  { label: 'My bookings', to: '/my-bookings' },
  { label: 'Services', to: '/services' },
  { label: 'Compare cars', to: '/compare' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { itemCount } = useCart()
  const { user, isAuthLoading } = useAuth()
  const { unreadCount } = useNotifications()
  const accountPath = user?.role === 'provider'
    ? '/provider/dashboard'
    : user?.role === 'admin' ? '/admin' : '/profile'
  const visibleLinks = links.filter(({ to }) => (
    !['/my-orders', '/my-bookings'].includes(to) || user?.role === 'customer'
  ))
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <Container className="nav-container">
        <Link className="brand" to="/" aria-label="Drive Assist home" onClick={closeMenu}>
          <span className="brand-mark"><CarFront size={22} strokeWidth={2.2} aria-hidden="true" /></span>
          <span>drive<span className="brand-accent">assist</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {visibleLinks.map(({ label, to }) => (
            <NavLink key={to} end={to === '/'} to={to} className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          <Link className="cart-nav-link" to="/cart" aria-label={`Shopping cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}>
            <ShoppingCart size={18} aria-hidden="true" />
            <span>Cart</span>
            <span className="cart-nav-count" aria-hidden="true">{itemCount}</span>
          </Link>
          {user && <Link className="notification-nav-link" to="/notifications" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}>
            <Bell size={18} aria-hidden="true" />
            {unreadCount > 0 && <span className="notification-nav-count">{unreadCount > 99 ? '99+' : unreadCount}</span>}
          </Link>}
          {!isAuthLoading && (user ? (
            <>
              <Link className="login-link nav-account-link" to={accountPath}>{user.name}</Link>
              <LogoutButton className="login-link" />
            </>
          ) : (
            <>
              <Link className="login-link" to="/login">Log in</Link>
              <Button to="/register" className="nav-register">Create account</Button>
            </>
          ))}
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
          {visibleLinks.map(({ label, to }) => (
            <NavLink key={to} end={to === '/'} to={to} className={({ isActive }) => `mobile-nav-link${isActive ? ' nav-link-active' : ''}`} onClick={closeMenu}>
              {label}
            </NavLink>
          ))}
          <Link className="mobile-nav-link mobile-cart-link" to="/cart" onClick={closeMenu}>
            <ShoppingCart size={17} aria-hidden="true" /> Cart <span className="cart-nav-count">{itemCount}</span>
          </Link>
          {user && <Link className="mobile-nav-link" to="/notifications" onClick={closeMenu}>
            <Bell size={17} aria-hidden="true" /> Notifications {unreadCount > 0 && <span className="notification-nav-count">{unreadCount > 99 ? '99+' : unreadCount}</span>}
          </Link>}
          {!isAuthLoading && (user ? (
            <>
              <Link className="mobile-nav-link" to={accountPath} onClick={closeMenu}>{user.name}</Link>
              <LogoutButton className="mobile-nav-link" onClick={closeMenu} />
            </>
          ) : (
            <>
              <Link className="mobile-nav-link" to="/login" onClick={closeMenu}>Log in</Link>
              <Button to="/register" onClick={closeMenu}>Create account</Button>
            </>
          ))}
        </Container>
      </nav>
    </header>
  )
}