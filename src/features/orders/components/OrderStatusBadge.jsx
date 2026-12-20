export default function OrderStatusBadge({ status }) {
  const statusClass = status.toLowerCase().replace(/\s+/g, '-')
  return <span className={`order-status order-status-${statusClass}`}>{status}</span>
}
