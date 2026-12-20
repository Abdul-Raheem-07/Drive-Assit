import { Activity, CalendarDays, Package, ShoppingBag, Store, Users, UserRoundCheck, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import AdminDataTable from '../components/AdminDataTable'
import AdminPageIntro from '../components/AdminPageIntro'
import AdminStatCard from '../components/AdminStatCard'
import AdminStatusBadge from '../components/AdminStatusBadge'
import { useAdminData } from '../context/AdminDataContext'
import { useBookings } from '../../../context/BookingContext'
import { formatAdminDate, formatAdminPrice } from '../utils/adminHelpers'
import { getOrderTotal } from '../../orders/components/OrderCard'

const actionLinks = [
  { to: '/admin/products', label: 'Manage products', icon: Package },
  { to: '/admin/providers', label: 'Review providers', icon: Store },
  { to: '/admin/orders', label: 'Update orders', icon: ShoppingBag },
  { to: '/admin/bookings', label: 'View bookings', icon: CalendarDays },
]

export default function AdminDashboardPage() {
  const { users, providers, products, orders } = useAdminData()
  const { bookings: bookingRecords } = useBookings()
  const pendingProviders = providers.filter((provider) => provider.approvalStatus === 'Pending').length
  const recentOrders = orders.slice(0, 5)
  const recentBookings = bookingRecords.slice(0, 5).map((booking) => ({
    ...booking,
    adminStatus: booking.status.replace(' (demo)', '').replace('Requested', 'Pending'),
  }))
  const recentUsers = [...users].sort((a, b) => new Date(b.joinedAt) - new Date(a.joinedAt)).slice(0, 4)

  return (
    <div className="admin-page">
      <AdminPageIntro
        title="Dashboard overview"
        description="A snapshot of Drive Assist activity using fictional demonstration records."
      />
      <div className="admin-stat-grid">
        <AdminStatCard label="Total users" value={users.length} note="Sample accounts" icon={Users} tone="red" />
        <AdminStatCard label="Total providers" value={providers.length} note="Fictional providers" icon={Store} tone="blue" />
        <AdminStatCard label="Total products" value={products.length} note="Sample catalog" icon={Package} tone="purple" />
        <AdminStatCard label="Total orders" value={orders.length} note="Demo order records" icon={ShoppingBag} tone="green" />
        <AdminStatCard label="Total bookings" value={bookingRecords.length} note="Demo appointments" icon={CalendarDays} tone="orange" />
        <AdminStatCard label="Pending approvals" value={pendingProviders} note="Local review queue" icon={UserRoundCheck} tone="yellow" />
      </div>

      <div className="admin-dashboard-grid">
        <section className="admin-panel admin-dashboard-table-panel">
          <div className="admin-panel-heading"><div><h3>Recent orders</h3><p>Latest sample order records</p></div><Link to="/admin/orders" className="admin-text-link">All orders <ArrowUpRight size={15} /></Link></div>
          <AdminDataTable
            rows={recentOrders}
            columns={[
              { key: 'id', label: 'Order ID', render: (row) => <strong className="admin-mono">{row.id}</strong> },
              { key: 'date', label: 'Date', render: (row) => formatAdminDate(row.date) },
              { key: 'total', label: 'Total', render: (row) => formatAdminPrice(getOrderTotal(row, products)) },
              { key: 'adminStatus', label: 'Status', render: (row) => <AdminStatusBadge status={row.adminStatus} /> },
            ]}
          />
        </section>
        <section className="admin-panel admin-dashboard-table-panel">
          <div className="admin-panel-heading"><div><h3>Recent bookings</h3><p>Local demo appointments</p></div><Link to="/admin/bookings" className="admin-text-link">All bookings <ArrowUpRight size={15} /></Link></div>
          <AdminDataTable
            rows={recentBookings}
            columns={[
              { key: 'id', label: 'Reference', render: (row) => <strong className="admin-mono">{row.id}</strong> },
              { key: 'serviceId', label: 'Service', render: (row) => row.serviceId.replaceAll('-', ' ') },
              { key: 'date', label: 'Date', render: (row) => formatAdminDate(row.date) },
              { key: 'adminStatus', label: 'Status', render: (row) => <AdminStatusBadge status={row.adminStatus} /> },
            ]}
          />
        </section>
        <section className="admin-panel admin-registrations-panel">
          <div className="admin-panel-heading"><div><h3>Recent registrations</h3><p>Sample user sign-ups</p></div><Link to="/admin/users" className="admin-text-link">View users <ArrowUpRight size={15} /></Link></div>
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
          <div className="admin-panel-heading"><div><h3>Quick actions</h3><p>Shortcuts for demo management</p></div></div>
          <div className="admin-quick-actions">
            {actionLinks.map(({ to, label, icon: Icon }) => <Link key={to} to={to}><span><Icon size={18} /></span>{label}<ArrowUpRight size={15} /></Link>)}
          </div>
          <div className="admin-activity-note"><Activity size={17} /><span>Every action is a local preview. No customer, provider, or order is updated on a server.</span></div>
        </section>
      </div>
    </div>
  )
}
