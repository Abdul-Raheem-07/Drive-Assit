import { Link, useLocation } from 'react-router-dom'

const labels = {
  admin: 'Overview',
  users: 'Users',
  providers: 'Providers',
  products: 'Products',
  categories: 'Categories',
  services: 'Services',
  orders: 'Orders',
  bookings: 'Bookings',
  reviews: 'Reviews',
  settings: 'Settings',
}

export default function AdminBreadcrumbs() {
  const { pathname } = useLocation()
  const parts = pathname.split('/').filter(Boolean)

  return (
    <nav className="admin-breadcrumbs" aria-label="Breadcrumb">
      <Link to="/admin">Admin</Link>
      {parts.slice(1).map((part, index) => (
        <span key={`${part}-${index}`}>
          <i aria-hidden="true">/</i>
          <span aria-current={index === parts.length - 2 ? 'page' : undefined}>
            {labels[part] || part}
          </span>
        </span>
      ))}
    </nav>
  )
}
