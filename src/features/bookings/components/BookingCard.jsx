import { ArrowRight, CalendarDays, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAdminData } from '../../admin/context/AdminDataContext'
import BookingStatusBadge from './BookingStatusBadge'
import { formatPrice } from '../../parts/components/formatPrice'

export default function BookingCard({ booking }) {
  const { providers, services } = useAdminData()
  const service = services.find((item) => item.id === booking.serviceId) || booking.serviceSnapshot
  const provider = providers.find((item) => item.id === booking.providerId) || booking.providerSnapshot
  if (!service || !provider) return null

  return (
    <article className="booking-history-card">
      <div className="booking-history-icon"><CalendarDays size={20} aria-hidden="true" /></div>
      <div className="booking-history-main">
        <div className="booking-history-top">
          <div><span className="card-kicker">Demo reference</span><h2>{booking.id}</h2></div>
          <BookingStatusBadge status={booking.status} />
        </div>
        <p className="booking-history-service">{service.name} · {provider.name}</p>
        <div className="booking-history-meta">
          <span><CalendarDays size={14} aria-hidden="true" /> {booking.date}</span>
          <span><Clock3 size={14} aria-hidden="true" /> {booking.timeSlot}</span>
        </div>
        <div className="booking-history-bottom">
          <strong>{formatPrice(booking.price)}</strong>
          <Link to={`/my-bookings/${booking.id}`}>View details <ArrowRight size={14} aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  )
}
