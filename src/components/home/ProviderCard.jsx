import { ArrowRight, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ProviderCard({ provider }) {
  const initials = provider.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()

  return (
    <article className="provider-card">
      <div className="provider-card-top">
        <span className="provider-avatar" aria-hidden="true">{initials}</span>
        <span className="provider-status">{provider.is_demo ? 'Demo profile' : 'Approved provider'}</span>
      </div>
      <h3>{provider.name}</h3>
      <span className="provider-category">{provider.category}</span>
      <div className="provider-meta">
        <span><MapPin size={15} aria-hidden="true" /> {provider.location || 'Area not listed'}</span>
        <span>{provider.rating == null
          ? 'No verified ratings'
          : <><Star size={15} aria-hidden="true" /> {provider.rating.toFixed(1)}</>}</span>
      </div>
      <Link className="card-action" to={`/providers/${provider.id}`}>View profile <ArrowRight size={15} aria-hidden="true" /></Link>
    </article>
  )
}