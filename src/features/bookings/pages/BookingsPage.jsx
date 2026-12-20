import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import { listCustomerBookings } from '../api/bookings'
import EmptyState from '../../parts/components/EmptyState'
import BookingCard from '../components/BookingCard'

export default function BookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listCustomerBookings()
      .then((records) => {
        if (active) setBookings(records)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  if (loading) return <PageLoader />

  return (
    <Container className="service-page">
      <header className="service-page-heading service-page-heading-compact">
        <div><p className="eyebrow">Your account · Backend bookings</p><h1>My bookings</h1><p>Requests and statuses are loaded from your signed-in account. Pending requests have not been accepted by providers.</p></div>
        <Link className="button button-secondary" to="/services">Browse services</Link>
      </header>
      {error && <FormFeedback type="error">{error}</FormFeedback>}
      {bookings.length ? (
        <div className="booking-history-list">
          {bookings.map((booking) => <BookingCard booking={booking} key={booking.id} />)}
        </div>
      ) : (
        <EmptyState
          title={error ? 'Bookings could not be loaded' : 'No bookings yet'}
          description={error ? 'Check your connection and try loading your bookings again.' : 'Explore services to request an appointment. Your request will be stored in the backend.'}
          action={error
            ? <button className="button button-secondary" type="button" onClick={() => window.location.reload()}>Retry</button>
            : <Link className="button button-primary" to="/services">Browse services</Link>}
        />
      )}
    </Container>
  )
}
