import { useState } from 'react'
import { CalendarDays, CarFront, MapPin, Phone, UserRound } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import { useBookings } from '../../../context/BookingContext'
import { useAdminData } from '../../admin/context/AdminDataContext'
import { sampleBookings } from '../../../data/sampleBookings'
import EmptyState from '../../parts/components/EmptyState'
import BookingStatusBadge from '../components/BookingStatusBadge'
import { formatPrice } from '../../parts/components/formatPrice'

export default function BookingDetailsPage() {
  const { bookingId } = useParams()
  const { getBooking, cancelBooking } = useBookings()
  const { providers, services } = useAdminData()
  const booking = getBooking(bookingId)
  const [cancelledHere, setCancelledHere] = useState(false)

  if (!booking) {
    return (
      <Container className="service-page">
        <EmptyState
          title="Demo booking not found"
          description="That reference is not included in the sample or locally saved booking history."
          action={<Link className="button button-primary" to="/my-bookings">Back to my bookings</Link>}
        />
      </Container>
    )
  }

  const serviceInCatalog = services.find((item) => item.id === booking.serviceId)
  const service = serviceInCatalog || booking.serviceSnapshot
  const provider = providers.find((item) => item.id === booking.providerId) || booking.providerSnapshot
  if (!service || !provider) {
    return (
      <Container className="service-page">
        <EmptyState title="Booking details unavailable" description="This demo record references service data that is no longer available." />
      </Container>
    )
  }

  const isLocallyCreated = !sampleBookings.some((sample) => sample.id === booking.id)
  const canCancel = !['Completed (demo)', 'Cancelled (demo)'].includes(booking.status)

  function handleCancel() {
    cancelBooking(booking.id)
    setCancelledHere(true)
  }

  return (
    <Container className="service-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/my-bookings">My bookings</Link><span aria-hidden="true">/</span><span>{booking.id}</span>
      </nav>
      <header className="booking-detail-header">
        <div><p className="eyebrow">Demo booking reference</p><h1>{booking.id}</h1><p>Created {new Date(booking.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
        <BookingStatusBadge status={booking.status} />
      </header>

      {isLocallyCreated && (
        <div className="booking-confirmation-banner" role="status">
          <strong>Demo booking saved locally.</strong> This is not a real provider confirmation. Availability has not been checked with the provider.
        </div>
      )}
      {booking.status === 'Cancelled (demo)' && (
        <div className="booking-cancelled-banner" role="status">
          {cancelledHere ? 'The booking was cancelled in this local demo only.' : 'This sample booking is marked cancelled in local demo data.'} This does not cancel an appointment with a real provider.
        </div>
      )}

      <div className="booking-detail-layout">
        <div className="booking-detail-main">
          <section className="booking-detail-card">
            <h2><CalendarDays size={18} aria-hidden="true" /> Service &amp; appointment</h2>
            <div className="booking-service-row">
              {service.image ? <img src={service.image} alt="" /> : <span className="order-line-image-placeholder" aria-hidden="true" />}
              <div>{serviceInCatalog ? <Link to={`/services/${service.id}`}>{service.name}</Link> : <strong>{service.name} · removed from sample directory</strong>}<span>{service.duration} · sample estimate</span></div>
              <strong>{formatPrice(booking.price)}</strong>
            </div>
            <dl className="booking-detail-list">
              <div><dt>Provider</dt><dd><Link to={`/providers/${provider.id}`}>{provider.name}</Link></dd></div>
              <div><dt>Appointment date</dt><dd>{booking.date} at {booking.timeSlot}</dd></div>
              <div><dt>Service location</dt><dd>{booking.address || 'Not retained after this demo session'}</dd></div>
              <div><dt>Provider area</dt><dd>{provider.location} · sample location</dd></div>
            </dl>
          </section>

          <section className="booking-detail-card">
            <h2><CarFront size={18} aria-hidden="true" /> Vehicle information</h2>
            <dl className="booking-detail-list">
              <div><dt>Vehicle</dt><dd>{booking.vehicleMake} {booking.vehicleModel}</dd></div>
              <div><dt>Registration</dt><dd>{booking.registration || 'Not retained after this demo session'}</dd></div>
              {booking.notes && <div><dt>Additional notes</dt><dd>{booking.notes}</dd></div>}
            </dl>
          </section>

          <section className="booking-detail-card">
            <h2><UserRound size={18} aria-hidden="true" /> Customer information</h2>
            <dl className="booking-detail-list">
              <div><dt>Customer</dt><dd>{booking.customerName || 'Not retained after this demo session'}</dd></div>
              <div><dt>Phone</dt><dd><Phone size={14} aria-hidden="true" /> {booking.phone || 'Not retained after this demo session'}</dd></div>
            </dl>
          </section>
        </div>

        <aside className="booking-detail-actions">
          <h2>Demo status</h2>
          <BookingStatusBadge status={booking.status} />
          <p>Price shown is an estimate from sample data. Provider availability is not live or confirmed.</p>
          {canCancel && (
            <button className="button button-secondary booking-cancel-button" type="button" onClick={handleCancel}>
              Cancel demo booking
            </button>
          )}
          <Link className="booking-detail-back" to="/my-bookings">Back to my bookings</Link>
        </aside>
      </div>
    </Container>
  )
}
