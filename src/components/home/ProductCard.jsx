import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ProductCard({ name, type, image }) {
  return (
    <article className="product-card">
      <Link className="product-image-wrap" to="/parts" aria-label={`View ${name}`}>
        <img className="product-image" src={image} alt="Automotive placeholder image" loading="lazy" />
        <span className="image-placeholder-label">Preview image</span>
      </Link>
      <div className="product-card-body">
        <span className="card-kicker">{type}</span>
        <h3>{name}</h3>
        <p className="placeholder-price">Price coming soon</p>
        <Link className="card-action" to="/parts">View details <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </article>
  )
}