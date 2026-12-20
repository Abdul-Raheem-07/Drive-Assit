import { ArrowRight, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../parts/components/formatPrice'

export default function ProviderCard({ provider }) {
  return (
    <article className="provider-market-card">
      <div className="provider-market-top">
        <img src={provider.image} alt="" loading="lazy" />
        <span className={`provider-availability${provider.available ? '' : ' provider-availability-busy'}`}>
          <span />{provider.available ? 'Available (sample)' : 'Not taking demo requests'}
        </span>
      </div>
      <p className="service-market-category">{provider.category}</p>
      <h2><Link to={`/providers/${provider.id}`}>{provider.name}</Link></h2>
      <p className="provider-market-description">{provider.description}</p>
      <div className="provider-market-meta">
        <span><MapPin size={15} aria-hidden="true" /> {provider.location}</span>
        <span><Star size={15} aria-hidden="true" /> {provider.rating.toFixed(1)} <small>sample rating · {provider.reviewCount} sample reviews</small></span>
      </div>
      <div className="provider-market-footer">
        <span>From <strong>{formatPrice(provider.startingPrice)}</strong></span>
        <Link className="service-view-button" to={`/providers/${provider.id}`}>View profile <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </article>
  )
}
