import { ArrowRight, PackageCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { products as sampleProducts } from '../../../data/products'
import OrderStatusBadge from './OrderStatusBadge'
import { formatPrice } from '../../parts/components/formatPrice'

export function getOrderSubtotal(order, products = sampleProducts) {
  return order.items.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.productId)
    return sum + (item.unitPrice ?? product?.price ?? 0) * item.quantity
  }, 0)
}

export function getOrderTotal(order, products = sampleProducts) {
  return getOrderSubtotal(order, products) + order.deliveryCharge
}

export default function OrderCard({ order, products = sampleProducts }) {
  const productNames = order.items.map((item) => products.find((product) => product.id === item.productId)?.name || item.productName).filter(Boolean)

  return (
    <article className="order-card">
      <div className="order-card-icon"><PackageCheck size={21} aria-hidden="true" /></div>
      <div className="order-card-main">
        <div className="order-card-heading">
          <div><span className="card-kicker">Sample order</span><h2>{order.id}</h2></div>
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
