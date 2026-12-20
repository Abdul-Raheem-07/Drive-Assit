import { useState } from 'react'
import { Eye } from 'lucide-react'
import AdminDataTable from '../components/AdminDataTable'
import AdminDialog from '../components/AdminDialog'
import AdminListingControls from '../components/AdminListingControls'
import AdminPageIntro from '../components/AdminPageIntro'
import AdminPagination from '../components/AdminPagination'
import AdminStatusBadge from '../components/AdminStatusBadge'
import useAdminList from '../hooks/useAdminList'
import { useAdminData } from '../context/AdminDataContext'
import { formatAdminDate, formatAdminPrice } from '../utils/adminHelpers'

const statuses = ['Pending', 'Accepted', 'In Progress', 'Completed', 'Cancelled', 'Rejected']

export default function AdminBookingsPage() {
  const { providers, services, bookings, updateCollection } = useAdminData()
  const [selectedId, setSelectedId] = useState(null)
  const filters = [
    { key: 'adminStatus', label: 'Status', options: statuses, plural: 'statuses' },
    { key: 'providerId', label: 'Provider', plural: 'providers', options: providers.map((provider) => ({ value: provider.id, label: provider.name })) },
  ]
  const list = useAdminList(bookings, { search: (booking) => `${booking.id} ${booking.customerName} ${booking.service?.name || ''} ${booking.providerId}`, filters })
  const selectedBooking = bookings.find((booking) => booking.id === selectedId)

  function setBookingStatus(id, adminStatus) {
    if (adminStatus !== 'Cancelled') return
    updateCollection('bookings', (current) => current.map((booking) => booking.id === id ? { ...booking, adminStatus, status: 'cancelled' } : booking))
  }

  return (
    <div className="admin-page">
      <AdminPageIntro title="Booking management" description="Review backend booking requests. The current admin API permits cancellation only; providers manage the other workflow transitions." />
      <AdminListingControls query={list.query} onQueryChange={list.updateQuery} searchPlaceholder="Search reference, customer or service" filters={filters} values={list.filterValues} onFilterChange={list.updateFilter} onClear={list.clearFilters} />
      <section className="admin-panel admin-list-panel">
        <div className="admin-panel-heading"><div><h3>Bookings <span className="admin-count">{list.filteredRows.length}</span></h3><p>Cancellation updates are persisted by the backend</p></div></div>
        <AdminDataTable rows={list.pageRows} columns={[
          { key: 'id', label: 'Reference', render: (booking) => <strong className="admin-mono">{booking.id}</strong> },
          { key: 'serviceId', label: 'Service', render: (booking) => booking.service?.name || services.find((service) => service.id === booking.serviceId)?.name || booking.serviceId },
          { key: 'providerId', label: 'Provider', render: (booking) => providers.find((provider) => provider.id === booking.providerId)?.name || booking.provider?.name || '—' },
          { key: 'date', label: 'Appointment', render: (booking) => <span>{formatAdminDate(booking.date)}<small className="admin-cell-subtitle">{booking.timeSlot}</small></span> },
          { key: 'adminStatus', label: 'Status', render: (booking) => <select className="admin-inline-select" aria-label={`Update status for booking ${booking.id}`} value={booking.adminStatus} onChange={(event) => setBookingStatus(booking.id, event.target.value)}>{[booking.adminStatus, ...(['Pending', 'Accepted'].includes(booking.adminStatus) ? ['Cancelled'] : [])].map((status) => <option key={status}>{status}</option>)}</select> },
          { key: 'actions', label: 'Details', render: (booking) => <button type="button" className="admin-row-action" onClick={() => setSelectedId(booking.id)}><Eye size={15} />View</button> },
        ]} emptyTitle="No bookings match these filters" />
        <AdminPagination page={list.page} pageCount={list.pageCount} total={list.filteredRows.length} pageSize={list.pageSize} onPageChange={list.setPage} />
      </section>
      {selectedBooking && <AdminDialog title={`Booking ${selectedBooking.id}`} onClose={() => setSelectedId(null)} wide>
        <div className="admin-detail-list">
          <p><span>Customer</span><strong>{selectedBooking.customerName}</strong></p>
          <p><span>Service</span><strong>{selectedBooking.service?.name || services.find((service) => service.id === selectedBooking.serviceId)?.name || selectedBooking.serviceId}</strong></p>
          <p><span>Provider</span><strong>{providers.find((provider) => provider.id === selectedBooking.providerId)?.name || selectedBooking.provider?.name || '—'}</strong></p>
          <p><span>Schedule</span><strong>{formatAdminDate(selectedBooking.date)} · {selectedBooking.timeSlot}</strong></p>
          <p><span>Vehicle</span><strong>{selectedBooking.vehicleMake} {selectedBooking.vehicleModel}</strong></p>
          <p><span>Registration</span><strong>{selectedBooking.registration || '—'}</strong></p>
          <p><span>Address</span><strong>{selectedBooking.address}</strong></p>
          <p><span>Status</span><AdminStatusBadge status={selectedBooking.adminStatus} /></p>
          <p><span>Price</span><strong>{formatAdminPrice(selectedBooking.price)}</strong></p>
        </div>
      </AdminDialog>}
    </div>
  )
}
