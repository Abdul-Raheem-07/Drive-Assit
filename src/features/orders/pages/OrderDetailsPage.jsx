import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MapPin, PackageCheck } from 'lucide-react'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import EmptyState from '../../parts/components/EmptyState'
import { formatPrice } from '../../parts/components/formatPrice'
import OrderStatusBadge from '../components/OrderStatusBadge'
import { getOrderTotal } from '../components/OrderCard'
import { cancelOrder, getOrder } from '../api/orders'

export default function OrderDetailsPage() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    let active = true
    getOrder(orderId)
      .then((record) => { if (active) setOrder(record) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [orderId])

  async function handleCancel() {
    if (!window.confirm('Cancel this order?')) return
    setCancelling(true)
    setActionError('')
    try {
      const response = await cancelOrder(orderId)
      setOrder(response.data)
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <PageLoader />
  if (!order) {
    return (
      <Container className="store-page">
        {error && <FormFeedback type="error">{error}</FormFeedback>}
        <EmptyState
          title="Order not found"
          description={error || 'That order does not belong to your account or is unavailable.'}
          action={<Link className="button button-primary" to="/my-orders">Back to my orders</Link>}
        />
      </Container>
    )
  }

  const delivery = order.delivery || {}

  return (
    <Container className="store-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/my-orders">My orders</Link><span aria-hidden="true">/</span><span>{order.reference || order.id}</span>
      </nav>
      <header className="order-detail-heading">
        <div><p className="eyebrow">Order</p><h1>{order.reference || order.id}</h1><p>Placed {new Date(order.created_at).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
        <OrderStatusBadge status={order.status} />
      </header>
      {actionError && <FormFeedback type="error">{actionError}</FormFeedback>}
      <div className="order-detail-layout">
        <div className="order-detail-main">
          <section className="order-detail-card">
            <h2><PackageCheck size={19} aria-hidden="true" /> Ordered products</h2>
            {order.items.map((item) => {
              const name = item.product_name || item.productName || 'Removed product'
              const image = item.image || item.image_url
              return (
                <div className="order-line-item" key={item.id}>
                  {image ? <img src={image} alt={name} /> : <span className="order-line-image-placeholder" aria-hidden="true" />}
                  <div><strong>{name}</strong><span>{item.brand ? `${item.brand} · ` : ''}Qty {item.quantity}</span></div>
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              )
            })}
          </section>
          <section className="order-detail-card">
            <h2><MapPin size={19} aria-hidden="true" /> Delivery information</h2>
            <address>
              <strong>{delivery.name}</strong><br />
              {delivery.address}<br />
              {delivery.city}<br />
              {delivery.phone}<br />
              {delivery.email}
            </address>
          </section>
        </div>
        <aside className="order-detail-card order-detail-summary">
          <h2>Order summary</h2>
          <div className="cart-summary-line"><span>Subtotal</span><strong>{formatPrice(order.subtotal)}</strong></div>
          <div className="cart-summary-line"><span>Delivery</span><strong>{formatPrice(order.delivery_fee ?? order.deliveryCharge)}</strong></div>
          <div className="cart-summary-line"><span>Payment method</span><strong>{order.paymentMethod || order.payment_method}</strong></div>
          <div className="cart-summary-line"><span>Payment status</span><strong>{order.payment_status}</strong></div>
          <div className="cart-summary-total"><span>Order total</span><strong>{formatPrice(getOrderTotal(order))}</strong></div>
          {['pending', 'confirmed'].includes(order.status) && <button className="button button-secondary" type="button" disabled={cancelling} onClick={handleCancel}>{cancelling ? 'Cancelling…' : 'Cancel order'}</button>}
          <Link className="text-link" to="/my-orders">Back to my orders</Link>
        </aside>
      </div>
    </Container>
  )
}
