import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../../../components/common/Button'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import { createCustomerBooking } from '../api/bookings'
import { listProviders, listServices } from '../../services/api/directory'
import EmptyState from '../../parts/components/EmptyState'
import BookingForm from '../components/BookingForm'
import BookingSummary from '../../services/components/BookingSummary'
import { formatPrice } from '../../parts/components/formatPrice'

function getFieldErrors(error) {
  const errors = Object.fromEntries(
    Object.entries(error.errors || {}).map(([key, messages]) => [key, Array.isArray(messages) ? messages[0] : messages]),
  )
  if (errors.time) {
    errors.timeSlot = errors.time
    delete errors.time
  }
  return errors
}

export default function BookingPage() {
  const { serviceId } = useParams()
  const navigate = useNavigate()
  const [services, setServices] = useState([])
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [review, setReview] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    setReview(null)
    setFieldErrors({})
    Promise.all([listServices({ per_page: 50 }), listProviders({ per_page: 50 })])
      .then(([serviceRecords, providerRecords]) => {
        if (!active) return
        setServices(serviceRecords)
        setProviders(providerRecords)
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [serviceId])

  if (loading) return <PageLoader />
  if (loadError) {
    return <Container className="service-page"><FormFeedback type="error">{loadError} Please check the backend connection and try again.</FormFeedback></Container>
  }

  const initialService = services.find((service) => service.id === serviceId)
  if (!initialService) {
    return (
      <Container className="service-page">
        <EmptyState
          title="Service not found"
          description="Choose a service currently listed in the backend catalogue."
          action={<Link className="button button-primary" to="/services">Browse services</Link>}
        />
      </Container>
    )
  }

  const reviewService = review ? services.find((service) => service.id === review.serviceId) : null
  const reviewProvider = review ? providers.find((provider) => provider.id === review.providerId) : null

  async function confirmBooking() {
    if (!review) return
    setSubmitting(true)
    setSubmitError('')
    setFieldErrors({})
    try {
      const booking = await createCustomerBooking({
        service_id: review.serviceId,
        provider_id: review.providerId,
        date: review.date,
        time: review.timeSlot,
        vehicle_make: review.vehicleMake.trim(),
        vehicle_model: review.vehicleModel.trim(),
        vehicle_registration: review.registration.trim() || null,
        address: review.address.trim(),
        instructions: review.notes.trim() || null,
      })
      navigate(`/my-bookings/${encodeURIComponent(booking.id)}`, { state: { bookingCreated: true } })
    } catch (error) {
      setFieldErrors(getFieldErrors(error))
      setSubmitError(error.message)
      setReview(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Container className="service-page booking-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/services">Services</Link><span aria-hidden="true">/</span><Link to={`/services/${initialService.id}`}>{initialService.name}</Link><span aria-hidden="true">/</span><span>Booking request</span>
      </nav>
      <header className="service-page-heading service-page-heading-compact">
        <div><p className="eyebrow">Backend booking request</p><h1>{review ? 'Review your request' : 'Request a service'}</h1><p>Your provider must accept the request before it becomes an appointment.</p></div>
        <span className="booking-estimate">From <strong>{formatPrice(review?.price ?? initialService.startingPrice)}</strong></span>
      </header>

      {submitError && <FormFeedback type="error">{submitError}</FormFeedback>}
      {review && reviewService && reviewProvider ? (
        <div className="booking-review-layout">
          <BookingSummary booking={review} service={reviewService} provider={reviewProvider} />
          <div className="booking-review-actions">
            <Button className="button-secondary" type="button" disabled={submitting} onClick={() => setReview(null)}><ArrowLeft size={16} aria-hidden="true" /> Edit details</Button>
            <Button type="button" disabled={submitting} onClick={confirmBooking}>
              {submitting ? 'Submitting…' : 'Submit booking request'} <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : (
        <BookingForm
          initialServiceId={initialService.id}
          services={services}
          providers={providers}
          fieldErrors={fieldErrors}
          submitting={submitting}
          onReview={(values) => {
            setFieldErrors({})
            setSubmitError('')
            setReview(values)
          }}
        />
      )}
    </Container>
  )
}
