import { useEffect, useState } from 'react'
import { CalendarDays, CarFront, MapPin, Phone, UserRound } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import { cancelCustomerBooking, getCustomerBooking } from '../api/bookings'
import EmptyState from '../../parts/components/EmptyState'
import BookingStatusBadge from '../components/BookingStatusBadge'
import { formatPrice } from '../../parts/components/formatPrice'
import ReviewSubmission from '../../reviews/components/ReviewSubmission'

export default function BookingDetailsPage() {
  const { bookingId } = useParams()
  const location = useLocation()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setBooking(null)
    getCustomerBooking(bookingId)
      .then((record) => {
        if (active) setBooking(record)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [bookingId])

  async function handleCancel() {
    if (!booking || !window.confirm('Cancel this pending booking request?')) return
    setCancelling(true)
    setActionError('')
    try {
      setBooking(await cancelCustomerBooking(booking.id))
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <PageLoader />
  if (!booking) {
    return (
      <Container className="service-page">
        {error && <FormFeedback type="error">{error}</FormFeedback>}
        <EmptyState
          title="Booking not found"
          description="This reference is not available in your backend booking history."
          action={<Link className="button button-primary" to="/my-bookings">Back to my bookings</Link>}
        />
      </Container>
    )
  }

  const service = booking.serviceSnapshot
  const provider = booking.providerSnapshot
  const canCancel = booking.status === 'pending'
    && new Date(booking.starts_at).getTime() > Date.now()

  return (
    <Container className="service-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/my-bookings">My bookings</Link><span aria-hidden="true">/</span><span>{booking.id}</span>
      </nav>
      <header className="booking-detail-header">
        <div><p className="eyebrow">Booking reference</p><h1>{booking.id}</h1><p>Created {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' }) : 'recently'}</p></div>
        <BookingStatusBadge status={booking.status} />
      </header>

      <div className="booking-confirmation-banner" role="status">
        <strong>{location.state?.bookingCreated ? 'Booking request submitted.' : 'Booking request details.'}</strong> The current status is {booking.status.replace(/_/g, ' ')}. Provider acceptance is still required; no payment was collected.
      </div>
      {booking.isDemo && <FormFeedback type="info">The service and provider are seeded demo catalogue records. This booking itself is stored by the backend.</FormFeedback>}
      {actionError && <FormFeedback type="error">{actionError}</FormFeedback>}

      <div className="booking-detail-layout">
        <div className="booking-detail-main">
          <section className="booking-detail-card">
            <h2><CalendarDays size={18} aria-hidden="true" /> Service &amp; appointment</h2>
            <div className="booking-service-row">
              {service.image ? <img src={service.image} alt="" /> : <span className="order-line-image-placeholder" aria-hidden="true" />}
              <div><Link to={`/services/${service.id}`}>{service.name}</Link><span>{service.duration}</span></div>
              <strong>{formatPrice(booking.price)}</strong>
            </div>
            <dl className="booking-detail-list">
              <div><dt>Provider</dt><dd><Link to={`/providers/${provider.id}`}>{provider.name}</Link></dd></div>
              <div><dt>Appointment date</dt><dd>{booking.date} at {booking.timeSlot} ({booking.timezone})</dd></div>
              <div><dt>Service location</dt><dd>{booking.address || 'Not provided'}</dd></div>
              <div><dt>Provider area</dt><dd>{provider.location || 'Not listed'}</dd></div>
            </dl>
          </section>
          <section className="booking-detail-card">
            <h2>Review this service</h2>
            <p>Reviews can be submitted after the provider marks the booking completed. They are moderated before publication.</p>
            <ReviewSubmission bookingReference={booking.id} disabled={booking.status !== 'completed'} />
          </section>

          <section className="booking-detail-card">
            <h2><CarFront size={18} aria-hidden="true" /> Vehicle information</h2>
            <dl className="booking-detail-list">
              <div><dt>Vehicle</dt><dd>{booking.vehicleMake} {booking.vehicleModel}</dd></div>
              {booking.registration && <div><dt>Registration</dt><dd>{booking.registration}</dd></div>}
              {booking.notes && <div><dt>Additional instructions</dt><dd>{booking.notes}</dd></div>}
            </dl>
          </section>

          <section className="booking-detail-card">
            <h2><UserRound size={18} aria-hidden="true" /> Customer information</h2>
            <dl className="booking-detail-list">
              <div><dt>Customer</dt><dd>{booking.customerName}</dd></div>
              <div><dt>Phone</dt><dd><Phone size={14} aria-hidden="true" /> {booking.phone || 'Not listed in account profile'}</dd></div>
            </dl>
          </section>
        </div>

        <aside className="booking-detail-actions">
          <h2>Booking status</h2>
          <BookingStatusBadge status={booking.status} />
          <p>Provider confirmation is required before this request becomes an accepted appointment.</p>
          {canCancel && (
            <button className="button button-secondary booking-cancel-button" type="button" disabled={cancelling} onClick={handleCancel}>
              {cancelling ? 'Cancelling…' : 'Cancel booking request'}
            </button>
          )}
          <Link className="booking-detail-back" to="/my-bookings">Back to my bookings</Link>
        </aside>
      </div>
    </Container>
  )
}
