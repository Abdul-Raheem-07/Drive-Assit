export default function BookingStatusBadge({ status }) {
  const statusClass = status.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')
  return <span className={`booking-status booking-status-${statusClass}`}>{status}</span>
}
