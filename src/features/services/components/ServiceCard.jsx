import { ArrowRight, Clock3, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../parts/components/formatPrice'

export default function ServiceCard({ service }) {
  return (
    <article className="service-market-card">
      <Link className="service-market-image" to={`/services/${service.id}`} aria-label={`View ${service.name} details`}>
        {service.image
          ? <img src={service.image} alt={`${service.name} automotive service sample`} loading="lazy" />
          : <span className="sample-image-placeholder">No sample image available</span>}
        <span className="service-sample-label">{service.is_demo ? 'Demo catalogue' : 'Service'}</span>
      </Link>
      <div className="service-market-body">
        <span className="service-market-category">{service.category}</span>
        <h2><Link to={`/services/${service.id}`}>{service.name}</Link></h2>
        <p>{service.description}</p>
        <div className="service-market-meta">
          <span><MapPin size={14} aria-hidden="true" /> {service.locations.length ? `${service.locations.length} service areas` : 'Service area varies'}</span>
          <span><Clock3 size={14} aria-hidden="true" /> {service.duration}</span>
        </div>
        <div className="service-market-footer">
          <span>From <strong>{formatPrice(service.startingPrice)}</strong></span>
          <Link className="service-view-button" to={`/services/${service.id}`}>View details <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  )
}
