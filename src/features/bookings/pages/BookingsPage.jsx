import { Link } from 'react-router-dom'
import Container from '../../../components/common/Container'
import { useBookings } from '../../../context/BookingContext'
import EmptyState from '../../parts/components/EmptyState'
import BookingCard from '../components/BookingCard'

export default function BookingsPage() {
  const { bookings } = useBookings()

  return (
    <Container className="service-page">
      <header className="service-page-heading service-page-heading-compact">
        <div><p className="eyebrow">Your account · Demo bookings</p><h1>My bookings</h1><p>Sample booking history and locally saved demo requests. No provider confirmations are represented here.</p></div>
        <Link className="button button-secondary" to="/services">Browse services</Link>
      </header>
      {bookings.length ? (
        <>
          <div className="booking-history-list">
            {bookings.map((booking) => <BookingCard booking={booking} key={booking.id} />)}
          </div>
          <p className="booking-demo-footnote">All entries, statuses, appointment times, and prices are demonstration data only.</p>
        </>
      ) : (
        <EmptyState
          title="No demo bookings yet"
          description="Explore the sample service directory to review the booking flow."
          action={<Link className="button button-primary" to="/services">Browse services</Link>}
        />
      )}
    </Container>
  )
}
