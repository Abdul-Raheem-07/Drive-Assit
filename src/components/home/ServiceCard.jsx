import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ServiceCard({ name, description, icon: Icon }) {
  return (
    <Link className="service-card" to={`/services?category=${encodeURIComponent(name)}`}>
      <span className="service-icon"><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span>
      <span className="service-card-copy">
        <span className="service-name">{name}</span>
        <span className="service-description">{description}</span>
      </span>
      <ArrowUpRight className="service-arrow" size={17} aria-hidden="true" />
    </Link>
  )
}