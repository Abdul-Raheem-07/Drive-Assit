import { useState } from 'react'
import { Eye } from 'lucide-react'
import AdminDataTable from '../components/AdminDataTable'
import AdminDialog from '../components/AdminDialog'
import AdminListingControls from '../components/AdminListingControls'
import AdminPageIntro from '../components/AdminPageIntro'
import AdminPagination from '../components/AdminPagination'
import AdminStatusBadge from '../components/AdminStatusBadge'
import useAdminList from '../hooks/useAdminList'
import { useAdminData } from '../context/AdminDataContext'
import { formatAdminDate, formatAdminPrice } from '../utils/adminHelpers'
import { getOrderTotal } from '../../orders/components/OrderCard'

const statuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const filters = [{ key: 'adminStatus', label: 'Status', options: statuses, plural: 'statuses' }]

export default function AdminOrdersPage() {
  const { orders, products, updateCollection } = useAdminData()
  const [selectedId, setSelectedId] = useState(null)
  const list = useAdminList(orders, { search: (order) => `${order.id} ${order.delivery?.name || ''} ${order.delivery?.email || ''}`, filters })
  const selectedOrder = orders.find((order) => order.id === selectedId)

  function setOrderStatus(orderId, status) {
    const publicStatus = status === 'Shipped' ? 'In transit' : status
    updateCollection('orders', (current) => current.map((order) => order.id === orderId ? { ...order, adminStatus: status, status: publicStatus } : order))
  }
  const getOrderItems = (order) => order.items.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId),
  }))

  return (
    <div className="admin-page">
      <AdminPageIntro title="Order management" description="Review sample orders and update their status in this browser demo only." />
      <AdminListingControls query={list.query} onQueryChange={list.updateQuery} searchPlaceholder="Search order ID or customer" filters={filters} values={list.filterValues} onFilterChange={list.updateFilter} onClear={list.clearFilters} />
      <section className="admin-panel admin-list-panel">
        <div className="admin-panel-heading"><div><h3>Orders <span className="admin-count">{list.filteredRows.length}</span></h3><p>No live fulfillment or payment status is connected</p></div></div>
        <AdminDataTable rows={list.pageRows} columns={[
          { key: 'id', label: 'Order ID', render: (order) => <strong className="admin-mono">{order.id}</strong> },
          { key: 'customer', label: 'Customer', render: (order) => <span><strong>{order.delivery?.name || 'Sample customer'}</strong><small className="admin-cell-subtitle">{order.delivery?.email}</small></span> },
          { key: 'date', label: 'Order date', render: (order) => formatAdminDate(order.date) },
          { key: 'total', label: 'Total', render: (order) => formatAdminPrice(getOrderTotal(order, products)) },
          { key: 'adminStatus', label: 'Demo status', render: (order) => <select className="admin-inline-select" aria-label={`Update demo status for order ${order.id}`} value={order.adminStatus} onChange={(event) => setOrderStatus(order.id, event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select> },
          { key: 'actions', label: 'Details', render: (order) => <button type="button" className="admin-row-action" onClick={() => setSelectedId(order.id)}><Eye size={15} />View</button> },
        ]} emptyTitle="No orders match these filters" />
        <AdminPagination page={list.page} pageCount={list.pageCount} total={list.filteredRows.length} pageSize={list.pageSize} onPageChange={list.setPage} />
      </section>
      {selectedOrder && <AdminDialog title={`Order ${selectedOrder.id} · demo`} onClose={() => setSelectedId(null)} wide>
        <div className="admin-detail-list">
          <p><span>Customer</span><strong>{selectedOrder.delivery?.name}</strong></p><p><span>Order date</span><strong>{formatAdminDate(selectedOrder.date)}</strong></p>
          <p><span>Payment method</span><strong>{selectedOrder.paymentMethod}</strong></p><p><span>Status</span><AdminStatusBadge status={selectedOrder.adminStatus} /></p>
        </div>
        <h3 className="admin-dialog-subheading">Ordered items</h3>
        <div className="admin-order-items">{getOrderItems(selectedOrder).map((item) => <div key={item.productId}><span>{item.product?.name || item.productName || 'Removed sample product'} × {item.quantity}</span><strong>{formatAdminPrice((item.unitPrice ?? item.product?.price ?? 0) * item.quantity)}</strong></div>)}</div>
        <div className="admin-order-total"><span>Demo total, including delivery</span><strong>{formatAdminPrice(getOrderTotal(selectedOrder, products))}</strong></div>
        <p className="admin-form-note">Status changes are local and do not update a real order.</p>
      </AdminDialog>}
    </div>
  )
}
