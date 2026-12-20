import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import EmptyState from '../../parts/components/EmptyState'
import OrderCard from '../components/OrderCard'
import { listOrders } from '../api/orders'

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listOrders()
      .then((records) => { if (active) setOrders(records) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  if (loading) return <PageLoader />

  return (
    <Container className="store-page">
      <header className="store-page-heading store-page-heading-compact">
        <div><p className="eyebrow">Your account · Backend orders</p><h1>My orders</h1><p>Orders placed by your signed-in account appear here.</p></div>
        <Link className="button button-secondary" to="/parts">Browse parts</Link>
      </header>
      {error && <FormFeedback type="error">{error}</FormFeedback>}
      {orders.length ? <div className="orders-list">
        {orders.map((order) => <OrderCard key={order.id} order={order} />)}
      </div> : <EmptyState
        title={error ? 'Orders could not be loaded' : 'No orders yet'}
        description={error ? 'Check your connection and retry.' : 'Your completed checkout orders will appear here.'}
        action={error
          ? <button className="button button-secondary" type="button" onClick={() => window.location.reload()}>Retry</button>
          : <Link className="button button-primary" to="/parts">Browse parts</Link>}
      />}
    </Container>
  )
}
