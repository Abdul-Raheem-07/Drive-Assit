import { Link } from 'react-router-dom'
import Container from '../../../components/common/Container'
import { useAdminData } from '../../admin/context/AdminDataContext'
import OrderCard from '../components/OrderCard'

export default function OrdersPage() {
  const { orders, products } = useAdminData()

  return (
    <Container className="store-page">
      <header className="store-page-heading store-page-heading-compact">
        <div><p className="eyebrow">Your account · Sample data</p><h1>My orders</h1><p>Example order history for demonstrating the Drive Assist orders experience.</p></div>
        <Link className="button button-secondary" to="/parts">Browse parts</Link>
      </header>
      <div className="orders-list">
        {orders.map((order) => <OrderCard key={order.id} order={order} products={products} />)}
      </div>
      <p className="store-demo-disclaimer">These order records are sample content only and are not associated with a real purchase.</p>
    </Container>
  )
}
