import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../../components/common/Button'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import FormField from '../../../components/auth/FormField'
import { useCart } from '../../../context/CartContext'
import CartSummary from '../components/CartSummary'
import EmptyState from '../components/EmptyState'
import { formatPrice } from '../components/formatPrice'
import { validateCheckoutDetails } from '../utils/checkoutValidation'

const DELIVERY_CHARGE = 350
const initialDetails = { fullName: '', email: '', phone: '', address: '', city: '' }

export default function CheckoutPage() {
  const { items, subtotal } = useCart()
  const [details, setDetails] = useState(initialDetails)
  const [errors, setErrors] = useState({})
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [confirmation, setConfirmation] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setDetails((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateCheckoutDetails(details)
    setErrors(nextErrors)

    if (items.length === 0 || Object.keys(nextErrors).length > 0) return
    setConfirmation(true)
  }

  if (confirmation) {
    return (
      <Container className="store-page">
        <section className="checkout-confirmation">
          <span className="checkout-confirmation-icon"><CheckCircle2 size={32} aria-hidden="true" /></span>
          <p className="eyebrow">Demo checkout complete</p>
          <h1>Sample order summary</h1>
          <FormFeedback type="info">This is a frontend demonstration only. No real order was placed, payment was taken, personal information saved, or backend contacted.</FormFeedback>
          <p className="checkout-demo-reference">Demo reference <strong>DA-DEMO-CHECKOUT</strong></p>
          <p className="checkout-payment-label">Selected payment method: <strong>{paymentMethod === 'cod' ? 'Cash on Delivery (demo)' : 'Online Payment (unavailable)'}</strong></p>
          <div className="checkout-confirmation-items">
            {items.map(({ product, quantity }) => (
              <div key={product.id}><span>{product.name} × {quantity}</span><strong>{formatPrice(product.price * quantity)}</strong></div>
            ))}
            <div><span>Delivery</span><strong>{formatPrice(DELIVERY_CHARGE)}</strong></div>
            <div className="checkout-confirmation-total"><span>Demo total</span><strong>{formatPrice(subtotal + DELIVERY_CHARGE)}</strong></div>
          </div>
          <p className="checkout-confirmation-recipient">Delivery details entered for this preview: {details.fullName}, {details.city}. These details have not been saved.</p>
          <div className="checkout-confirmation-actions">
            <Link className="button button-secondary" to="/parts">Continue shopping</Link>
            <Link className="button button-primary" to="/my-orders">View sample order history</Link>
          </div>
        </section>
      </Container>
    )
  }

  if (!items.length) {
    return (
      <Container className="store-page">
        <EmptyState
          title="Add a sample part before checkout"
          description="Your cart is empty. Choose an item from the sample catalog to preview checkout."
          action={<Link className="button button-primary" to="/parts">Browse sample parts</Link>}
        />
      </Container>
    )
  }

  return (
    <Container className="store-page">
      <header className="store-page-heading store-page-heading-compact">
        <div><p className="eyebrow">Demo checkout</p><h1>Delivery details</h1><p>Enter sample details to preview the order confirmation. Nothing will be submitted or saved.</p></div>
      </header>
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
              <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={(event) => setPaymentMethod(event.target.value)} />
              <span><strong>Cash on Delivery</strong><small>Demo selection only; no order will be placed.</small></span>
            </label>
            <label className="payment-option payment-option-disabled">
              <input type="radio" name="paymentMethod" value="online" disabled />
              <span><strong>Online Payment <em>Unavailable</em></strong><small>Online payments are not available in this demo.</small></span>
            </label>
          </fieldset>

          <Button className="checkout-submit" type="submit">Preview demo order</Button>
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
          <CartSummary subtotal={subtotal} delivery={DELIVERY_CHARGE} checkout />
        </aside>
      </div>
    </Container>
  )
}
