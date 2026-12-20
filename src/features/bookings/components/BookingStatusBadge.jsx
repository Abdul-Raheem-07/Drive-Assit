export default function BookingStatusBadge({ status }) {
  const statusClass = String(status || 'unknown').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')
  const label = String(status || 'Unknown').replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
  return <span className={`booking-status booking-status-${statusClass}`}>{label}</span>
}
