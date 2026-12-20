import { Link } from 'react-router-dom'
import Container from '../../../components/common/Container'
import { useCart } from '../../../context/CartContext'
import CartItem from '../components/CartItem'
import CartSummary from '../components/CartSummary'
import EmptyState from '../components/EmptyState'

export default function CartPage() {
  const { items, subtotal } = useCart()

  return (
    <Container className="store-page">
      <header className="store-page-heading store-page-heading-compact">
        <div><p className="eyebrow">Your selection · Demo cart</p><h1>Shopping cart</h1><p>Your cart is saved in this browser for this sample catalog.</p></div>
      </header>

      {items.length ? (
        <div className="cart-layout">
          <section className="cart-items-list" aria-label="Cart items">
            {items.map((item) => <CartItem key={item.productId} item={item} />)}
            <Link className="text-link cart-continue-link" to="/parts">Continue shopping</Link>
          </section>
          <CartSummary subtotal={subtotal} />
        </div>
      ) : (
        <EmptyState
          title="Your cart is empty"
          description="Browse the sample catalog and add a part to see it here."
          action={<Link className="button button-primary" to="/parts">Explore sample parts</Link>}
        />
      )}
    </Container>
  )
}
