import { Link } from 'react-router-dom'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import { useCart } from '../../../context/CartContext'
import CartItem from '../components/CartItem'
import CartSummary from '../components/CartSummary'
import EmptyState from '../components/EmptyState'

export default function CartPage() {
  const { items, subtotal, deliveryFee, loading, error, isPersistent } = useCart()

  if (loading) return <PageLoader />

  return (
    <Container className="store-page">
      <header className="store-page-heading store-page-heading-compact">
        <div><p className="eyebrow">Your selection</p><h1>Shopping cart</h1><p>{isPersistent ? 'Your cart is linked to your signed-in account.' : 'Guest cart is saved in this browser and can be merged after customer sign-in.'}</p></div>
      </header>
      {error && <FormFeedback type="error">{error}</FormFeedback>}

      {items.length ? (
        <div className="cart-layout">
          <section className="cart-items-list" aria-label="Cart items">
            {items.map((item) => <CartItem key={item.productId} item={item} />)}
            <Link className="text-link cart-continue-link" to="/parts">Continue shopping</Link>
          </section>
          <CartSummary subtotal={subtotal} delivery={deliveryFee} />
        </div>
      ) : (
        <EmptyState
          title="Your cart is empty"
          description={error ? 'The cart could not be loaded or updated.' : 'Browse available parts and add an item to see it here.'}
          action={<Link className="button button-primary" to="/parts">Explore sample parts</Link>}
        />
      )}
    </Container>
  )
}
