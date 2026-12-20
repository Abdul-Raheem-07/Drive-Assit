import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import AdminBreadcrumbs from './AdminBreadcrumbs'

const pageTitles = {
  '/admin': 'Overview',
  '/admin/users': 'User management',
  '/admin/providers': 'Provider management',
  '/admin/products': 'Product management',
  '/admin/categories': 'Category management',
  '/admin/services': 'Service management',
  '/admin/orders': 'Order management',
  '/admin/bookings': 'Booking management',
  '/admin/reviews': 'Review management',
  '/admin/settings': 'Admin settings',
}

export default function AdminHeader({ onMenuClick }) {
  const { pathname } = useLocation()
  const title = pageTitles[pathname] || 'Admin'

  return (
    <header className="admin-header">
      <button className="admin-icon-button admin-menu-button" type="button" onClick={onMenuClick} aria-label="Open navigation">
        <Menu size={21} />
      </button>
      <div className="admin-header-heading">
        <AdminBreadcrumbs />
        <h1>{title}</h1>
      </div>
      <div className="admin-header-profile">
        <span className="admin-header-avatar" aria-hidden="true">DA</span>
        <span><strong>Demo Admin</strong><small>Local preview</small></span>
      </div>
    </header>
  )
}
