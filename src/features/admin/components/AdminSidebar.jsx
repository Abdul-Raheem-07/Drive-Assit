import {
  BarChart3, CalendarDays, ClipboardList, FolderTree, Gauge, LogOut,
  MessageSquareText, Package, Settings, ShoppingBag, Users, Wrench, X,
  ArrowLeft, Store, CarFront,
} from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import LogoutButton from '../../../components/auth/LogoutButton'

const navigation = [
  { label: 'Overview', path: '/admin', icon: Gauge, end: true },
  { label: 'Users', path: '/admin/users', icon: Users },
  { label: 'Providers', path: '/admin/providers', icon: Store },
  { label: 'Products', path: '/admin/products', icon: Package },
  { label: 'Cars', path: '/admin/cars', icon: CarFront },
  { label: 'Categories', path: '/admin/categories', icon: FolderTree },
  { label: 'Services', path: '/admin/services', icon: Wrench },
  { label: 'Orders', path: '/admin/orders', icon: ShoppingBag },
  { label: 'Bookings', path: '/admin/bookings', icon: CalendarDays },
  { label: 'Reviews', path: '/admin/reviews', icon: MessageSquareText },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
]

export default function AdminSidebar({ open = false, onClose }) {
  return (
    <aside className={`admin-sidebar${open ? ' is-open' : ''}`} aria-label="Admin navigation">
      <div className="admin-sidebar-brand">
        <Link to="/admin" className="admin-brand-lockup" onClick={onClose}>
          <span className="admin-brand-mark"><BarChart3 size={21} /></span>
          <span><strong>Drive Assist</strong><small>ADMIN CONSOLE</small></span>
        </Link>
        <button className="admin-icon-button admin-sidebar-close" type="button" onClick={onClose} aria-label="Close navigation">
          <X size={20} />
        </button>
      </div>
      <div className="admin-sidebar-demo"><span className="admin-demo-dot" /> Development API</div>
      <nav className="admin-sidebar-nav">
        <p className="admin-nav-caption">WORKSPACE</p>
        {navigation.map(({ label, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            className={({ isActive }) => `admin-nav-link${isActive ? ' is-active' : ''}`}
            onClick={onClose}
          >
            <Icon size={18} strokeWidth={1.9} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="admin-sidebar-bottom">
        <Link to="/" className="admin-nav-link" onClick={onClose}><ArrowLeft size={18} /><span>Back to Website</span></Link>
        <LogoutButton className="admin-nav-link admin-logout-link" onClick={onClose}>
          <LogOut size={18} /><span>Logout</span>
        </LogoutButton>
        <div className="admin-sidebar-disclaimer">Access is enforced by the Laravel API</div>
      </div>
    </aside>
  )
}
