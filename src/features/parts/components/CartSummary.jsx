import { Link } from 'react-router-dom'
import { formatPrice } from './formatPrice'

export default function CartSummary({ subtotal, delivery = 0, checkout = false }) {
  return (
    <aside className="cart-summary">
      <h2>{checkout ? 'Order summary' : 'Cart summary'}</h2>
      <div className="cart-summary-line"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
      {checkout && <div className="cart-summary-line"><span>Delivery</span><strong>{delivery ? formatPrice(delivery) : 'Free'}</strong></div>}
      <div className="cart-summary-total"><span>Total</span><strong>{formatPrice(subtotal + delivery)}</strong></div>
      {!checkout && (
        <Link className="button button-primary cart-checkout-link" to="/checkout">Proceed to checkout</Link>
      )}
      {!checkout && <p>Shipping is calculated at checkout.</p>}
      {checkout && <p>COD is selected. No online payment is processed.</p>}
    </aside>
  )
}
