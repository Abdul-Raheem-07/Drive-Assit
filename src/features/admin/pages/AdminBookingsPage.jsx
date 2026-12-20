import { useState } from 'react'
import { Eye } from 'lucide-react'
import { useBookings } from '../../../context/BookingContext'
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
  const { providers, services } = useAdminData()
  const { bookings: bookingRecords, updateBookingStatus } = useBookings()
  const [selectedId, setSelectedId] = useState(null)
  const statusToDisplay = {
    'Requested (demo)': 'Pending',
    'Accepted (demo)': 'Accepted',
    'In Progress (demo)': 'In Progress',
    'Completed (demo)': 'Completed',
    'Cancelled (demo)': 'Cancelled',
    'Rejected (demo)': 'Rejected',
  }
  const statusToStored = Object.fromEntries(Object.entries(statusToDisplay).map(([stored, display]) => [display, stored]))
  const bookings = bookingRecords.map((booking) => ({ ...booking, adminStatus: statusToDisplay[booking.status] || 'Pending' }))
  const filters = [
    { key: 'adminStatus', label: 'Status', options: statuses, plural: 'statuses' },
    { key: 'providerId', label: 'Provider', plural: 'providers', options: providers.map((provider) => ({ value: provider.id, label: provider.name })) },
  ]
  const list = useAdminList(bookings, { search: (booking) => `${booking.id} ${booking.customerName} ${booking.serviceId} ${booking.providerId}`, filters })
  const selectedBooking = bookings.find((booking) => booking.id === selectedId)

  function setBookingStatus(id, adminStatus) {
    updateBookingStatus(id, statusToStored[adminStatus])
  }

  return (
    <div className="admin-page">
      <AdminPageIntro title="Booking management" description="Review fictional booking requests and adjust local demo statuses. No provider is notified." />
      <AdminListingControls query={list.query} onQueryChange={list.updateQuery} searchPlaceholder="Search reference, customer or service" filters={filters} values={list.filterValues} onFilterChange={list.updateFilter} onClear={list.clearFilters} />
      <section className="admin-panel admin-list-panel">
        <div className="admin-panel-heading"><div><h3>Bookings <span className="admin-count">{list.filteredRows.length}</span></h3><p>Appointment data and status changes are local demonstrations</p></div></div>
        <AdminDataTable rows={list.pageRows} columns={[
          { key: 'id', label: 'Reference', render: (booking) => <strong className="admin-mono">{booking.id}</strong> },
          { key: 'serviceId', label: 'Service', render: (booking) => services.find((service) => service.id === booking.serviceId)?.name || booking.serviceId },
          { key: 'providerId', label: 'Provider', render: (booking) => providers.find((provider) => provider.id === booking.providerId)?.name || 'Sample provider' },
          { key: 'date', label: 'Appointment', render: (booking) => <span>{formatAdminDate(booking.date)}<small className="admin-cell-subtitle">{booking.timeSlot}</small></span> },
          { key: 'adminStatus', label: 'Demo status', render: (booking) => <select className="admin-inline-select" aria-label={`Update demo status for booking ${booking.id}`} value={booking.adminStatus} onChange={(event) => setBookingStatus(booking.id, event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select> },
          { key: 'actions', label: 'Details', render: (booking) => <button type="button" className="admin-row-action" onClick={() => setSelectedId(booking.id)}><Eye size={15} />View</button> },
        ]} emptyTitle="No bookings match these filters" />
        <AdminPagination page={list.page} pageCount={list.pageCount} total={list.filteredRows.length} pageSize={list.pageSize} onPageChange={list.setPage} />
      </section>
      {selectedBooking && <AdminDialog title={`Booking ${selectedBooking.id} · demo`} onClose={() => setSelectedId(null)} wide>
        <div className="admin-detail-list">
          <p><span>Customer</span><strong>{selectedBooking.customerName}</strong></p>
          <p><span>Service</span><strong>{services.find((service) => service.id === selectedBooking.serviceId)?.name || selectedBooking.serviceId}</strong></p>
          <p><span>Provider</span><strong>{providers.find((provider) => provider.id === selectedBooking.providerId)?.name || 'Sample provider'}</strong></p>
          <p><span>Schedule</span><strong>{formatAdminDate(selectedBooking.date)} · {selectedBooking.timeSlot}</strong></p>
          <p><span>Vehicle</span><strong>{selectedBooking.vehicleMake} {selectedBooking.vehicleModel}</strong></p>
          <p><span>Registration (sample)</span><strong>{selectedBooking.registration}</strong></p>
          <p><span>Address</span><strong>{selectedBooking.address}</strong></p>
          <p><span>Demo status</span><AdminStatusBadge status={selectedBooking.adminStatus} /></p>
          <p><span>Sample price</span><strong>{formatAdminPrice(selectedBooking.price)}</strong></p>
        </div>
        <p className="admin-form-note">The displayed sample booking details do not represent a confirmed appointment.</p>
      </AdminDialog>}
    </div>
  )
}
