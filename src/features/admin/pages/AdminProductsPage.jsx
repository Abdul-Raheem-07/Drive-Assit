import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import AdminConfirmDialog from '../components/AdminConfirmDialog'
import AdminDataTable from '../components/AdminDataTable'
import AdminListingControls from '../components/AdminListingControls'
import AdminPageIntro from '../components/AdminPageIntro'
import AdminPagination from '../components/AdminPagination'
import AdminRecordDialog from '../components/AdminRecordDialog'
import AdminStatusBadge from '../components/AdminStatusBadge'
import useAdminList from '../hooks/useAdminList'
import { useAdminData } from '../context/AdminDataContext'
import { formatAdminPrice, makeDemoId } from '../utils/adminHelpers'

const fields = [
  { name: 'name', label: 'Product name', required: true },
  { name: 'brand', label: 'Brand', required: true },
  { name: 'category', label: 'Category', type: 'select', required: true, options: [] },
  { name: 'price', label: 'Price (Rs.)', type: 'number', required: true, min: 0 },
  { name: 'stock', label: 'Stock quantity', type: 'number', required: true, min: 0, step: 1 },
  { name: 'status', label: 'Catalog status', type: 'select', required: true, options: ['Active', 'Inactive'], defaultValue: 'Active' },
  { name: 'image', label: 'Image URL', placeholder: 'HTTPS image URL' },
  { name: 'description', label: 'Description', type: 'textarea', required: true },
]

export default function AdminProductsPage() {
  const { products, categories, updateCollection } = useAdminData()
  const [editingProduct, setEditingProduct] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteProduct, setDeleteProduct] = useState(null)
  const categoryFilters = [{ key: 'category', label: 'Category', plural: 'categories', options: categories.map((item) => item.name) }, { key: 'stockFilter', label: 'Stock', plural: 'statuses', options: ['In stock', 'Out of stock'], getValue: (product) => product.stock > 0 ? 'In stock' : 'Out of stock' }]
  const list = useAdminList(products, { search: (product) => `${product.name} ${product.brand} ${product.id}`, filters: categoryFilters })

  function saveProduct(values) {
    if (editingProduct) {
      updateCollection('products', (current) => current.map((product) => product.id === editingProduct.id
        ? { ...product, ...values, price: Number(values.price), stock: Math.floor(values.stock) }
        : product))
    } else {
      updateCollection('products', (current) => [{
        ...values,
        id: makeDemoId('product'),
        price: Number(values.price),
        stock: Math.floor(values.stock),
        featured: false,
        specifications: {},
        createdAt: new Date().toISOString().slice(0, 10),
        active: true,
        status: values.status,
      }, ...current])
    }
    setShowForm(false)
    setEditingProduct(null)
  }
  function removeProduct() {
    updateCollection('products', (current) => current.filter((product) => product.id !== deleteProduct.id))
    setDeleteProduct(null)
  }

  return (
    <div className="admin-page">
      <AdminPageIntro title="Product management" description="Manage backend products, pricing, images, activation and stock. Deleting a product deactivates it to preserve order history." onAdd={() => { setEditingProduct(null); setShowForm(true) }} addLabel="Add product" />
      <AdminListingControls query={list.query} onQueryChange={list.updateQuery} searchPlaceholder="Search product or brand" filters={categoryFilters} values={list.filterValues} onFilterChange={list.updateFilter} onClear={list.clearFilters} />
      <section className="admin-panel admin-list-panel">
        <div className="admin-panel-heading"><div><h3>Products <span className="admin-count">{list.filteredRows.length}</span></h3><p>Stock and prices are managed by the backend</p></div></div>
        <AdminDataTable rows={list.pageRows} columns={[
          { key: 'name', label: 'Product', render: (product) => <div className="admin-product-cell">{product.image ? <img src={product.image} alt="" loading="lazy" /> : <span className="admin-product-placeholder"><Plus size={16} /></span>}<span><strong>{product.name}</strong><small>{product.brand}</small></span></div> },
          { key: 'category', label: 'Category' },
          { key: 'price', label: 'Price', render: (product) => formatAdminPrice(product.price) },
          { key: 'stock', label: 'Stock', render: (product) => <strong className={product.stock <= 5 ? 'admin-low-stock' : ''}>{product.stock}</strong> },
          { key: 'status', label: 'Availability', render: (product) => <AdminStatusBadge status={!product.active ? 'Inactive' : product.stock > 0 ? 'In stock' : 'Out of stock'} /> },
          { key: 'actions', label: 'Actions', render: (product) => <div className="admin-row-actions">
            <button type="button" className="admin-row-action" onClick={() => { setEditingProduct(product); setShowForm(true) }}><Pencil size={15} />Edit</button>
            <button type="button" className="admin-row-action action-danger" onClick={() => setDeleteProduct(product)}><Trash2 size={15} />Delete</button>
          </div> },
        ]} emptyTitle="No products match these filters" />
        <AdminPagination page={list.page} pageCount={list.pageCount} total={list.filteredRows.length} pageSize={list.pageSize} onPageChange={list.setPage} />
      </section>
      {showForm && <AdminRecordDialog title={editingProduct ? 'Edit product' : 'Add product'} fields={fields.map((field) => field.name === 'category' ? { ...field, options: categories.map((category) => category.name) } : field)} record={editingProduct} submitLabel={editingProduct ? 'Save product' : 'Add product'} onSave={saveProduct} onClose={() => { setShowForm(false); setEditingProduct(null) }} wide />}
      {deleteProduct && <AdminConfirmDialog title="Deactivate product?" description={`“${deleteProduct.name}” will be deactivated. Historical order snapshots will be retained.`} confirmLabel="Deactivate product" destructive onCancel={() => setDeleteProduct(null)} onConfirm={removeProduct} />}
    </div>
  )
}
