import { CalendarDays, Clock3, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { services as sampleServices } from '../../../data/services'

export default function ProviderDetails({ provider, services = sampleServices }) {
  const offeredServices = provider.serviceIds.map((serviceId) => services.find((service) => service.id === serviceId)).filter(Boolean)
  const isApprovedAndActive = provider.active !== false && provider.approvalStatus === 'Approved'

  return (
    <div className="provider-profile-grid">
      <section className="provider-profile-main">
        <div className="provider-profile-identity">
          {provider.image
            ? <img src={provider.image} alt="" />
            : <span className="sample-image-placeholder" aria-hidden="true">Provider</span>}
          <div>
            <p className="eyebrow">{provider.category}{provider.is_demo ? ' · Demo profile' : ''}</p>
            <h1>{provider.name}</h1>
            <p><MapPin size={15} aria-hidden="true" /> {provider.location || 'Service area not listed'}</p>
          </div>
        </div>
        <div className="provider-profile-section">
          <h2>About this provider</h2>
          <p>{provider.description}</p>
          {provider.is_demo && <p className="provider-demo-note">This provider profile is seeded demo content.</p>}
        </div>
        <div className="provider-profile-section">
          <h2>Services offered</h2>
          <div className="provider-offered-services">
            {offeredServices.map((service) => (
              <Link to={`/services/${service.id}`} key={service.id}>
                <span>{service.name}</span><strong>From Rs {Number(service.startingPrice || 0).toLocaleString('en-PK')}</strong>
              </Link>
            ))}
            {!offeredServices.length && <p>No services are currently listed for this provider.</p>}
          </div>
        </div>
        {provider.rating != null && <div className="provider-profile-section">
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
        </div>}
      </section>

      <aside className="provider-profile-sidebar">
        <div className="provider-availability-card">
          <span className={`provider-availability${provider.available && isApprovedAndActive ? '' : ' provider-availability-busy'}`}>
          <span />{provider.available && isApprovedAndActive ? 'Approved provider' : 'Not currently accepting requests'}
          </span>
          {provider.startingPrice != null && <><p>Starting price</p><strong>Rs {provider.startingPrice.toLocaleString('en-PK')}</strong></>}
          <h2><CalendarDays size={17} aria-hidden="true" /> Booking availability</h2>
          <p><Clock3 size={15} aria-hidden="true" /> Available appointment slots are checked when you request a booking.</p>
          {provider.available && isApprovedAndActive && offeredServices.length > 0 ? (
            <Link className="button button-primary provider-book-button" to={`/book-service/${offeredServices[0].id}`}>Book service</Link>
          ) : (
            <button className="button button-primary provider-book-button" type="button" disabled>Currently unavailable</button>
          )}
          <small>Requests remain pending until the provider responds. No payment is collected here.</small>
        </div>
        {(provider.contactEmail || provider.contactPhone) && <div className="provider-contact-card">
          <h2>Business contact</h2>
          {provider.contactEmail && <a href={`mailto:${provider.contactEmail}`}>{provider.contactEmail}</a>}
          {provider.contactPhone && <a href={`tel:${provider.contactPhone.replace(/[^\d+]/g, '')}`}>{provider.contactPhone}</a>}
        </div>}
      </aside>
    </div>
  )
}
