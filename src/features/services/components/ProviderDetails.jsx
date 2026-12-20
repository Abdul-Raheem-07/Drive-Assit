import { useState } from 'react'
import { CalendarDays, Clock3, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { services as sampleServices } from '../../../data/services'

export default function ProviderDetails({ provider, services = sampleServices }) {
  const [selectedDay, setSelectedDay] = useState(provider.appointmentOptions[0])
  const offeredServices = provider.serviceIds.map((serviceId) => services.find((service) => service.id === serviceId)).filter(Boolean)
  const isApprovedAndActive = provider.active !== false && provider.approvalStatus === 'Approved'

  return (
    <div className="provider-profile-grid">
      <section className="provider-profile-main">
        <div className="provider-profile-identity">
          <img src={provider.image} alt="" />
          <div>
            <p className="eyebrow">{provider.category} · Sample provider</p>
            <h1>{provider.name}</h1>
            <p><MapPin size={15} aria-hidden="true" /> {provider.location} · Sample service area</p>
          </div>
        </div>
        <div className="provider-profile-section">
          <h2>About this provider</h2>
          <p>{provider.description}</p>
          <p className="provider-demo-note">Provider profile, location, and availability are fictional demonstration content.</p>
        </div>
        <div className="provider-profile-section">
          <h2>Services offered</h2>
          <div className="provider-offered-services">
            {offeredServices.map((service) => (
              <Link to={`/services/${service.id}`} key={service.id}>
                <span>{service.name}</span><strong>From Rs {service.startingPrice.toLocaleString('en-PK')}</strong>
              </Link>
            ))}
          </div>
        </div>
        <div className="provider-profile-section">
          <h2><Star size={18} aria-hidden="true" /> Ratings &amp; sample reviews</h2>
          <div className="provider-rating-summary"><strong>{provider.rating.toFixed(1)}</strong><span>out of 5 · {provider.reviewCount} sample reviews</span></div>
          <div className="provider-reviews">
            {provider.reviews.length ? provider.reviews.map((review) => (
              <article key={review.author + review.text}>
                <div><strong>{review.author}</strong><span><Star size={13} aria-hidden="true" /> {review.rating}.0 sample</span></div>
                <p>{review.text}</p>
              </article>
            )) : <p>No visible sample reviews.</p>}
          </div>
        </div>
      </section>

      <aside className="provider-profile-sidebar">
        <div className="provider-availability-card">
          <span className={`provider-availability${provider.available && isApprovedAndActive ? '' : ' provider-availability-busy'}`}>
          <span />{provider.available && isApprovedAndActive ? 'Available (sample)' : 'Not taking demo requests'}
          </span>
          <p>Sample starting price</p>
          <strong>Rs {provider.startingPrice.toLocaleString('en-PK')}</strong>
          <h2><CalendarDays size={17} aria-hidden="true" /> Appointment options</h2>
          <div className="appointment-day-options" role="group" aria-label="Sample appointment days">
            {provider.appointmentOptions.map((day) => (
              <button
                type="button"
                key={day}
                aria-pressed={selectedDay === day}
                className={selectedDay === day ? 'appointment-day-selected' : ''}
                onClick={() => setSelectedDay(day)}
              >
                {day}
              </button>
            ))}
          </div>
          <p><Clock3 size={15} aria-hidden="true" /> Sample appointment windows</p>
          <div className="provider-time-chips">
            {provider.timeSlots.map((slot) => <span key={slot}>{slot}</span>)}
          </div>
          {provider.available && isApprovedAndActive && offeredServices.length > 0 ? (
            <Link className="button button-primary provider-book-button" to={`/book-service/${offeredServices[0].id}`}>Book service</Link>
          ) : (
            <button className="button button-primary provider-book-button" type="button" disabled>Currently unavailable</button>
          )}
          <small>Appointment windows are sample data and are not confirmed with a provider.</small>
        </div>
        <div className="provider-contact-card">
          <h2>Sample contact details</h2>
          <a href={`mailto:${provider.contactEmail}`}>{provider.contactEmail}</a>
          <a href={`tel:${provider.contactPhone.replace(/[^\d+]/g, '')}`}>{provider.contactPhone}</a>
          <p>Fictional details for preview only.</p>
        </div>
      </aside>
    </div>
  )
}
