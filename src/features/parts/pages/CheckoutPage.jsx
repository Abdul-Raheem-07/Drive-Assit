import { useMemo, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../../components/common/Button'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import FormField from '../../../components/auth/FormField'
import PageLoader from '../../../components/common/PageLoader'
import { useAuth } from '../../../context/AuthContext'
import { useCart } from '../../../context/CartContext'
import { createOrder } from '../../orders/api/orders'
import CartSummary from '../components/CartSummary'
import EmptyState from '../components/EmptyState'
import { formatPrice } from '../components/formatPrice'
import { validateCheckoutDetails } from '../utils/checkoutValidation'

function createIdempotencyKey() {
  return globalThis.crypto?.randomUUID?.() || `checkout-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function mapServerErrors(errors) {
  const fieldNames = {
    customer_name: 'fullName',
    customer_email: 'email',
    customer_phone: 'phone',
    delivery_address: 'address',
    delivery_city: 'city',
  }
  return Object.fromEntries(Object.entries(errors || {}).map(([key, messages]) => [
    fieldNames[key] || key,
    Array.isArray(messages) ? messages[0] : String(messages),
  ]))
}

export default function CheckoutPage() {
  const { user } = useAuth()
  const { items, subtotal, deliveryFee, loading: cartLoading, error: cartError, resetCartAfterCheckout } = useCart()
  const [details, setDetails] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [order, setOrder] = useState(null)
  const idempotencyKey = useMemo(createIdempotencyKey, [])

  function handleChange(event) {
    const { name, value } = event.target
    setDetails((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateCheckoutDetails(details)
    setErrors(nextErrors)
    setSubmitError('')
    if (items.length === 0 || Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const response = await createOrder({
        customer_name: details.fullName.trim(),
        customer_email: details.email.trim(),
        customer_phone: details.phone.trim(),
        delivery_address: details.address.trim(),
        delivery_city: details.city.trim(),
      }, idempotencyKey)
      setOrder(response.data)
      resetCartAfterCheckout()
    } catch (requestError) {
      setErrors(mapServerErrors(requestError.errors))
      setSubmitError(requestError.message || 'The order could not be placed.')
    } finally {
      setSubmitting(false)
    }
  }

  if (cartLoading) return <PageLoader />

  if (order) {
    const delivery = order.delivery || {}
    return (
      <Container className="store-page">
        <section className="checkout-confirmation">
          <span className="checkout-confirmation-icon"><CheckCircle2 size={32} aria-hidden="true" /></span>
          <p className="eyebrow">Order received</p>
          <h1>Thank you for your order</h1>
          <FormFeedback type="info">This order is stored in the Drive Assist development backend. Cash on Delivery is selected; no online payment was processed.</FormFeedback>
          <p className="checkout-demo-reference">Order reference <strong>{order.reference || order.id}</strong></p>
          <p className="checkout-payment-label">Payment status: <strong>{order.payment_status || 'pending'}</strong></p>
          <div className="checkout-confirmation-items">
            {(order.items || []).map((item) => (
              <div key={item.id || item.product_id}><span>{item.product_name} × {item.quantity}</span><strong>{formatPrice(item.subtotal)}</strong></div>
            ))}
            <div><span>Delivery</span><strong>{formatPrice(order.delivery_fee)}</strong></div>
            <div className="checkout-confirmation-total"><span>Order total</span><strong>{formatPrice(order.total)}</strong></div>
          </div>
          <p className="checkout-confirmation-recipient">Delivery for {delivery.name}, {delivery.city}. Contact details are stored with this order.</p>
          <div className="checkout-confirmation-actions">
            <Link className="button button-secondary" to="/parts">Continue shopping</Link>
            <Link className="button button-primary" to={`/my-orders/${order.reference || order.id}`}>View order</Link>
          </div>
        </section>
      </Container>
    )
  }

  if (!items.length) {
    return (
      <Container className="store-page">
        <EmptyState
          title="Your cart is empty"
          description={cartError || 'Add an available part before checkout.'}
          action={<Link className="button button-primary" to="/parts">Browse parts</Link>}
        />
      </Container>
    )
  }

  return (
    <Container className="store-page">
      <header className="store-page-heading store-page-heading-compact">
        <div><p className="eyebrow">Secure checkout request</p><h1>Delivery details</h1><p>Prices, inventory, delivery fee and totals are revalidated by the backend. Online payment is not available.</p></div>
      </header>
      {submitError && <FormFeedback type="error">{submitError}</FormFeedback>}
      {cartError && <FormFeedback type="error">{cartError}</FormFeedback>}
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <section className="checkout-section">
            <h2>Customer information</h2>
            <div className="auth-fields-grid">
              <FormField className="form-field-full" name="fullName" label="Full name" autoComplete="name" value={details.fullName} onChange={handleChange} error={errors.fullName} />
              <FormField name="email" label="Email address" type="email" autoComplete="email" inputMode="email" value={details.email} onChange={handleChange} error={errors.email} />
              <FormField name="phone" label="Phone number" type="tel" autoComplete="tel" inputMode="tel" value={details.phone} onChange={handleChange} error={errors.phone} />
            </div>
          </section>

          <section className="checkout-section">
            <h2>Delivery address</h2>
            <div className="auth-fields-grid">
              <FormField className="form-field-full" name="address" label="Street address" autoComplete="street-address" value={details.address} onChange={handleChange} error={errors.address} />
              <FormField className="form-field-full" name="city" label="City" autoComplete="address-level2" value={details.city} onChange={handleChange} error={errors.city} />
            </div>
          </section>

          <fieldset className="checkout-section checkout-payment">
            <legend>Payment method</legend>
            <label className="payment-option payment-option-selected">
              <input type="radio" name="paymentMethod" value="cod" checked readOnly />
              <span><strong>Cash on Delivery</strong><small>Payment remains pending until collected. No online payment is taken.</small></span>
            </label>
          </fieldset>

          <Button className="checkout-submit" type="submit" disabled={submitting}>
            {submitting ? 'Placing order…' : 'Place COD order'}
          </Button>
        </form>

        <aside className="checkout-summary-column">
          <div className="checkout-order-items">
            <h2>Products ({items.length})</h2>
            {items.map(({ product, quantity }) => (
              <div className="checkout-order-item" key={product.id}>
                <img src={product.image} alt="" />
                <span>{product.name}<small>Qty {quantity}</small></span>
                <strong>{formatPrice(product.price * quantity)}</strong>
              </div>
            ))}
          </div>
          <CartSummary subtotal={subtotal} delivery={deliveryFee} checkout />
        </aside>
      </div>
    </Container>
  )
}
