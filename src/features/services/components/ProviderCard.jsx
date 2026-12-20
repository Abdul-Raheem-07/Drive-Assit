import { ArrowRight, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../parts/components/formatPrice'

export default function ProviderCard({ provider }) {
  return (
    <article className="provider-market-card">
      <div className="provider-market-top">
        {provider.image
          ? <img src={provider.image} alt="" loading="lazy" />
          : <div className="sample-image-placeholder" aria-hidden="true">Provider</div>}
        <span className={`provider-availability${provider.available ? '' : ' provider-availability-busy'}`}>
          <span />{provider.is_demo ? 'Demo profile · not a real business' : provider.available ? 'Approved services listed' : 'No services listed'}
        </span>
      </div>
      <p className="service-market-category">{provider.category}{provider.is_demo ? ' · Demo profile' : ''}</p>
      <h2><Link to={`/providers/${provider.id}`}>{provider.name}</Link></h2>
      <p className="provider-market-description">{provider.description}</p>
      <div className="provider-market-meta">
        <span><MapPin size={15} aria-hidden="true" /> {provider.location}</span>
        <span>{provider.rating == null
          ? 'No verified ratings'
          : <><Star size={15} aria-hidden="true" /> {provider.rating.toFixed(1)} <small>· {provider.reviewCount} reviews</small></>}</span>
      </div>
      <div className="provider-market-footer">
        <span>{provider.startingPrice == null
          ? 'See service pricing'
          : <>{provider.is_demo ? 'Sample price · ' : 'From '}<strong>{formatPrice(provider.startingPrice)}</strong></>}</span>
        <Link className="service-view-button" to={`/providers/${provider.id}`}>View profile <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </article>
  )
}
