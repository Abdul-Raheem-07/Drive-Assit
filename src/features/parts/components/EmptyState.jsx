import { SearchX } from 'lucide-react'

export default function EmptyState({ title, description, action }) {
  return (
    <div className="store-empty-state">
      <span className="store-empty-icon"><SearchX size={25} aria-hidden="true" /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  )
}
