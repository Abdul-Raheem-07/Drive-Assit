import { ArrowRight, PackageCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import OrderStatusBadge from './OrderStatusBadge'
import { formatPrice } from '../../parts/components/formatPrice'

export function getOrderSubtotal(order) {
  return Number(order.subtotal ?? order.items.reduce((sum, item) => sum + Number(item.unitPrice ?? item.unit_price ?? 0) * item.quantity, 0))
}

export function getOrderTotal(order) {
  return Number(order.total ?? getOrderSubtotal(order) + Number(order.deliveryCharge ?? order.delivery_fee ?? 0))
}

export default function OrderCard({ order }) {
  const productNames = order.items.map((item) => item.productName || item.product_name).filter(Boolean)

  return (
    <article className="order-card">
      <div className="order-card-icon"><PackageCheck size={21} aria-hidden="true" /></div>
      <div className="order-card-main">
        <div className="order-card-heading">
          <div><span className="card-kicker">Order</span><h2>{order.id}</h2></div>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="order-card-date">{new Date(`${order.date}T12:00:00`).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <p className="order-card-products">{productNames.join(', ')}</p>
        <div className="order-card-bottom">
          <strong>{formatPrice(getOrderTotal(order, products))}</strong>
          <Link className="store-view-link-text" to={`/my-orders/${order.id}`}>View details <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </article>
  )
}
