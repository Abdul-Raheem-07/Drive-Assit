const statusClass = (status) => String(status || 'Unknown').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function AdminStatusBadge({ status }) {
  return <span className={`admin-status-badge status-${statusClass(status)}`}>{status || 'Unknown'}</span>
}
