import { useCallback } from 'react'
import { CalendarDays, Clock3, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { services as sampleServices } from '../../../data/services'
import { getProviderReviews } from '../../reviews/api/reviews'
import PublicReviews from '../../reviews/components/PublicReviews'

export default function ProviderDetails({ provider, services = sampleServices }) {
  const loadReviews = useCallback(() => getProviderReviews(provider.id), [provider.id])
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
            <p className="eyebrow">{provider.category}{provider.is_demo ? ' · Demo profile · not a real business' : ''}</p>
            <h1>{provider.name}</h1>
            <p><MapPin size={15} aria-hidden="true" /> {provider.location || 'Service area not listed'}</p>
          </div>
        </div>
        <div className="provider-profile-section">
          <h2>About this provider</h2>
          <p>{provider.description}</p>
          {provider.is_demo && <p className="provider-demo-note">Sample content only. This profile, contact details, service prices, and availability are not a real business offer.</p>}
        </div>
        <div className="provider-profile-section">
          <h2>Services offered</h2>
          <div className="provider-offered-services">
            {offeredServices.map((service) => (
              <Link to={`/services/${service.id}`} key={service.id}>
                <span>{service.name}</span><strong>{provider.is_demo ? 'Sample price · ' : 'From Rs '}{Number(service.startingPrice || 0).toLocaleString('en-PK')}</strong>
              </Link>
            ))}
            {!offeredServices.length && <p>No services are currently listed for this provider.</p>}
          </div>
        </div>
        <PublicReviews loadReviews={loadReviews} title="Provider reviews" />
      </section>

      <aside className="provider-profile-sidebar">
        <div className="provider-availability-card">
          <span className={`provider-availability${provider.available && isApprovedAndActive ? '' : ' provider-availability-busy'}`}>
          <span />{provider.is_demo ? 'Demo listing · not verified' : provider.available && isApprovedAndActive ? 'Approved provider' : 'Not currently accepting requests'}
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
