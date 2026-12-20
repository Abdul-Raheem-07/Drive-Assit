import { Link, useParams } from 'react-router-dom'
import { MapPin, PackageCheck } from 'lucide-react'
import Container from '../../../components/common/Container'
import { useAdminData } from '../../admin/context/AdminDataContext'
import EmptyState from '../../parts/components/EmptyState'
import { formatPrice } from '../../parts/components/formatPrice'
import OrderStatusBadge from '../components/OrderStatusBadge'
import { getOrderTotal } from '../components/OrderCard'

export default function OrderDetailsPage() {
  const { orderId } = useParams()
  const { orders, products } = useAdminData()
  const order = orders.find((sampleOrder) => sampleOrder.id === orderId)

  if (!order) {
    return (
      <Container className="store-page">
        <EmptyState
          title="Sample order not found"
          description="That order ID is not included in the demonstration history."
          action={<Link className="button button-primary" to="/my-orders">Back to sample orders</Link>}
        />
      </Container>
    )
  }

  const subtotal = order.items.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.productId)
    return sum + (product ? product.price * item.quantity : 0)
  }, 0)

  return (
    <Container className="store-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/my-orders">My orders</Link><span aria-hidden="true">/</span><span>{order.id}</span>
      </nav>
      <header className="order-detail-heading">
        <div><p className="eyebrow">Sample order</p><h1>{order.id}</h1><p>Placed {new Date(`${order.date}T12:00:00`).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
        <OrderStatusBadge status={order.status} />
      </header>
      <div className="order-detail-layout">
        <div className="order-detail-main">
          <section className="order-detail-card">
            <h2><PackageCheck size={19} aria-hidden="true" /> Ordered products</h2>
            {order.items.map((item) => {
              const product = products.find((entry) => entry.id === item.productId)
              if (!product) return null
              return (
                <div className="order-line-item" key={item.productId}>
                  <img src={product.image} alt={`${product.name} sample`} />
                  <div><strong>{product.name}</strong><span>{product.brand} · Qty {item.quantity}</span></div>
                  <strong>{formatPrice(product.price * item.quantity)}</strong>
                </div>
              )
            })}
          </section>
          <section className="order-detail-card">
            <h2><MapPin size={19} aria-hidden="true" /> Delivery information</h2>
            <address>
              <strong>{order.delivery.name}</strong><br />
              {order.delivery.address}<br />
              {order.delivery.city}<br />
              {order.delivery.phone}<br />
              {order.delivery.email}
            </address>
          </section>
        </div>
        <aside className="order-detail-card order-detail-summary">
          <h2>Order summary</h2>
          <div className="cart-summary-line"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <div className="cart-summary-line"><span>Delivery</span><strong>{formatPrice(order.deliveryCharge)}</strong></div>
          <div className="cart-summary-line"><span>Payment method</span><strong>{order.paymentMethod}</strong></div>
          <div className="cart-summary-total"><span>Sample total</span><strong>{formatPrice(getOrderTotal(order, products))}</strong></div>
          <p>This record is sample data and does not represent a real order.</p>
          <Link className="text-link" to="/my-orders">Back to sample orders</Link>
        </aside>
      </div>
    </Container>
  )
}
