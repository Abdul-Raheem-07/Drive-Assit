import { Inbox } from 'lucide-react'

export default function AdminEmptyState({ title = 'Nothing to show yet', description = 'Try changing your search or filters.' }) {
  return (
    <div className="admin-empty-state">
      <span><Inbox size={22} /></span>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}
