import { ArrowRight, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ProviderCard({ name, category, initials }) {
  return (
    <article className="provider-card">
      <div className="provider-card-top">
        <span className="provider-avatar" aria-hidden="true">{initials}</span>
        <span className="provider-status">Sample listing</span>
      </div>
      <h3>{name}</h3>
      <span className="provider-category">{category}</span>
      <div className="provider-meta">
        <span><MapPin size={15} aria-hidden="true" /> Location placeholder</span>
        <span><Star size={15} aria-hidden="true" /> Rating placeholder</span>
      </div>
      <Link className="card-action" to="/services">View details <ArrowRight size={15} aria-hidden="true" /></Link>
    </article>
  )
}