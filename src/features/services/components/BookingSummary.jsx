import { CalendarDays, CarFront, MapPin, UserRound } from 'lucide-react'
import { formatPrice } from '../../parts/components/formatPrice'

export default function BookingSummary({ booking, service, provider }) {
  return (
    <section className="booking-review-summary">
      <div className="booking-summary-heading">
        <p className="eyebrow">Please review</p>
        <h2>Booking request</h2>
        <p>Submitting saves a pending request to the backend. The provider has not accepted it yet.</p>
      </div>
      <dl>
        <div><dt>Service</dt><dd>{service.name}</dd></div>
        <div><dt>Provider</dt><dd>{provider.name}</dd></div>
        <div><dt>Customer</dt><dd>{booking.customerName} · {booking.phone}</dd></div>
        <div><dt>Vehicle</dt><dd>{booking.vehicleMake} {booking.vehicleModel} · {booking.registration}</dd></div>
        <div><dt>Service location</dt><dd>{booking.address}</dd></div>
        <div><dt>Appointment</dt><dd><CalendarDays size={15} aria-hidden="true" /> {booking.date} at {booking.timeSlot}</dd></div>
        <div><dt>Provider quote</dt><dd>{formatPrice(booking.price)}</dd></div>
        {booking.notes && <div><dt>Additional notes</dt><dd>{booking.notes}</dd></div>}
      </dl>
      <div className="booking-summary-disclaimer"><MapPin size={15} aria-hidden="true" /> Seeded services and providers are demo catalogue records. No payment is collected, and the request remains pending until provider action.</div>
    </section>
  )
}
