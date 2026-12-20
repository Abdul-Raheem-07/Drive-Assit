import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../../../components/common/Button'
import Container from '../../../components/common/Container'
import { useAdminData } from '../../admin/context/AdminDataContext'
import EmptyState from '../../parts/components/EmptyState'
import { useBookings } from '../../../context/BookingContext'
import BookingForm from '../components/BookingForm'
import BookingSummary from '../../services/components/BookingSummary'
import { formatPrice } from '../../parts/components/formatPrice'

export default function BookingPage() {
  const { serviceId } = useParams()
  const navigate = useNavigate()
  const { createBooking } = useBookings()
  const { services, providers } = useAdminData()
  const [review, setReview] = useState(null)
  const initialService = services.find((service) => service.id === serviceId)

  if (!initialService || initialService.status === 'Unavailable') {
    return (
      <Container className="service-page">
        <EmptyState
          title={initialService ? 'Service unavailable' : 'Service not found'}
          description={initialService
            ? 'This sample service is currently unavailable for demo bookings.'
            : 'Choose a service from the sample directory before starting a demo booking.'}
          action={<Link className="button button-primary" to="/services">Browse sample services</Link>}
        />
      </Container>
    )
  }

  const reviewService = review ? services.find((service) => service.id === review.serviceId) : null
  const reviewProvider = review ? providers.find((provider) => provider.id === review.providerId) : null

  function confirmBooking() {
    if (!review || !reviewService || !reviewProvider) return
    const booking = createBooking({ ...review, price: reviewService.startingPrice })
    navigate(`/my-bookings/${booking.id}`)
  }

  return (
    <Container className="service-page booking-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/services">Services</Link><span aria-hidden="true">/</span><Link to={`/services/${initialService.id}`}>{initialService.name}</Link><span aria-hidden="true">/</span><span>Demo booking</span>
      </nav>
      <header className="service-page-heading service-page-heading-compact">
        <div><p className="eyebrow">Frontend-only demo</p><h1>{review ? 'Review your booking' : 'Request a service'}</h1><p>No provider is contacted, and no appointment is confirmed by this demo.</p></div>
        <span className="booking-estimate">From <strong>{formatPrice(reviewService?.startingPrice || initialService.startingPrice)}</strong></span>
      </header>

      {review && reviewService && reviewProvider ? (
        <div className="booking-review-layout">
          <BookingSummary booking={review} service={reviewService} provider={reviewProvider} />
          <div className="booking-review-actions">
            <Button className="button-secondary" type="button" onClick={() => setReview(null)}><ArrowLeft size={16} aria-hidden="true" /> Edit details</Button>
            <Button type="button" onClick={confirmBooking}>Save demo booking <ArrowRight size={16} aria-hidden="true" /></Button>
          </div>
          <p className="booking-confirmation-disclaimer">Saving creates a local demonstration record only. This is not a real provider confirmation.</p>
        </div>
      ) : (
        <BookingForm initialServiceId={initialService.id} onReview={setReview} />
      )}
    </Container>
  )
}
