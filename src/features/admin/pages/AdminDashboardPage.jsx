import { Activity, CalendarDays, Package, ShoppingBag, Store, Users, UserRoundCheck, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageLoader from '../../../components/common/PageLoader'
import AdminDataTable from '../components/AdminDataTable'
import AdminPageIntro from '../components/AdminPageIntro'
import AdminStatCard from '../components/AdminStatCard'
import AdminStatusBadge from '../components/AdminStatusBadge'
import { useAdminData } from '../context/AdminDataContext'
import { formatAdminDate, formatAdminPrice } from '../utils/adminHelpers'
import { getOrderTotal } from '../../orders/components/OrderCard'

const actionLinks = [
  { to: '/admin/products', label: 'Manage products', icon: Package },
  { to: '/admin/providers', label: 'Review providers', icon: Store },
  { to: '/admin/orders', label: 'Update orders', icon: ShoppingBag },
  { to: '/admin/bookings', label: 'View bookings', icon: CalendarDays },
]

export default function AdminDashboardPage() {
  const { users, products, orders, bookings, dashboard, loading } = useAdminData()
  const stats = dashboard.stats || {}
  const recentOrders = orders.slice(0, 5)
  const recentBookings = bookings.slice(0, 5)
  const recentUsers = users.slice(0, 4)

  if (loading) return <PageLoader />

  return (
    <div className="admin-page">
      <AdminPageIntro
        title="Dashboard overview"
        description="Live development data from the authenticated Drive Assist admin API."
      />
      <div className="admin-stat-grid">
        <AdminStatCard label="Total users" value={stats.total_users || 0} note="All account roles" icon={Users} tone="red" />
        <AdminStatCard label="Total providers" value={stats.total_providers || 0} note="Provider accounts" icon={Store} tone="blue" />
        <AdminStatCard label="Total products" value={stats.total_products || products.length} note="Active catalog" icon={Package} tone="purple" />
        <AdminStatCard label="Total orders" value={stats.total_orders || 0} note="Backend orders" icon={ShoppingBag} tone="green" />
        <AdminStatCard label="Total bookings" value={stats.total_bookings || 0} note="Customer requests" icon={CalendarDays} tone="orange" />
        <AdminStatCard label="Pending approvals" value={stats.pending_provider_approvals || 0} note="Provider review queue" icon={UserRoundCheck} tone="yellow" />
        <AdminStatCard label="Pending orders" value={stats.pending_orders || 0} note="Awaiting processing" icon={ShoppingBag} tone="blue" />
        <AdminStatCard label="Pending bookings" value={stats.pending_bookings || 0} note="Awaiting provider action" icon={CalendarDays} tone="orange" />
        <AdminStatCard label="Delivered revenue" value={formatAdminPrice(stats.revenue || 0)} note="Delivered orders only" icon={Activity} tone="green" />
        <AdminStatCard label="Low stock" value={stats.low_stock_products || 0} note="At or below configured threshold" icon={Package} tone="yellow" />
      </div>

      <div className="admin-dashboard-grid">
        <section className="admin-panel admin-dashboard-table-panel">
          <div className="admin-panel-heading"><div><h3>Recent orders</h3><p>Latest backend orders</p></div><Link to="/admin/orders" className="admin-text-link">All orders <ArrowUpRight size={15} /></Link></div>
          <AdminDataTable
            rows={recentOrders}
            columns={[
              { key: 'id', label: 'Order ID', render: (row) => <strong className="admin-mono">{row.id}</strong> },
              { key: 'date', label: 'Date', render: (row) => formatAdminDate(row.date) },
              { key: 'total', label: 'Total', render: (row) => formatAdminPrice(getOrderTotal(row)) },
              { key: 'adminStatus', label: 'Status', render: (row) => <AdminStatusBadge status={row.adminStatus} /> },
            ]}
          />
        </section>
        <section className="admin-panel admin-dashboard-table-panel">
          <div className="admin-panel-heading"><div><h3>Recent bookings</h3><p>Latest customer requests</p></div><Link to="/admin/bookings" className="admin-text-link">All bookings <ArrowUpRight size={15} /></Link></div>
          <AdminDataTable
            rows={recentBookings}
            columns={[
              { key: 'id', label: 'Reference', render: (row) => <strong className="admin-mono">{row.id}</strong> },
              { key: 'serviceId', label: 'Service', render: (row) => row.service?.name || row.serviceId.replaceAll('-', ' ') },
              { key: 'date', label: 'Date', render: (row) => formatAdminDate(row.date) },
              { key: 'adminStatus', label: 'Status', render: (row) => <AdminStatusBadge status={row.adminStatus} /> },
            ]}
          />
        </section>
        <section className="admin-panel admin-registrations-panel">
          <div className="admin-panel-heading"><div><h3>Recent registrations</h3><p>Latest account sign-ups</p></div><Link to="/admin/users" className="admin-text-link">View users <ArrowUpRight size={15} /></Link></div>
          <div className="admin-registration-list">
            {recentUsers.map((user) => (
              <div className="admin-registration-row" key={user.id}>
                <span className="admin-user-avatar">{user.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
                <div><strong>{user.name}</strong><small>{user.email}</small></div>
                <time>{formatAdminDate(user.joinedAt)}</time>
              </div>
            ))}
          </div>
        </section>
        <section className="admin-panel admin-quick-actions-panel">
          <div className="admin-panel-heading"><div><h3>Quick actions</h3><p>Server-backed administration</p></div></div>
          <div className="admin-quick-actions">
            {actionLinks.map(({ to, label, icon: Icon }) => <Link key={to} to={to}><span><Icon size={18} /></span>{label}<ArrowUpRight size={15} /></Link>)}
          </div>
          <div className="admin-activity-note"><Activity size={17} /><span>Changes are sent to the Laravel development API and protected by server-side admin authorization.</span></div>
        </section>
      </div>
    </div>
  )
}
