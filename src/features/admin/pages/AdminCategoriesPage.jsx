import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import AdminConfirmDialog from '../components/AdminConfirmDialog'
import AdminDataTable from '../components/AdminDataTable'
import AdminListingControls from '../components/AdminListingControls'
import AdminPageIntro from '../components/AdminPageIntro'
import AdminPagination from '../components/AdminPagination'
import AdminRecordDialog from '../components/AdminRecordDialog'
import AdminStatusBadge from '../components/AdminStatusBadge'
import useAdminList from '../hooks/useAdminList'
import { useAdminData } from '../context/AdminDataContext'
import { makeDemoId } from '../utils/adminHelpers'

const fields = [
  { name: 'name', label: 'Category name', required: true },
  { name: 'description', label: 'Description', type: 'textarea', required: true },
  { name: 'status', label: 'Status', type: 'select', required: true, options: ['Active', 'Inactive'], defaultValue: 'Active' },
]

export default function AdminCategoriesPage() {
  const { categories, products, updateCollection } = useAdminData()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const list = useAdminList(categories, { search: (category) => `${category.name} ${category.description}`, filters: [{ key: 'status', label: 'Status', options: ['Active', 'Inactive'], plural: 'statuses' }] })

  function save(values) {
    if (editing) {
      updateCollection('categories', (current) => current.map((item) => item.id === editing.id ? { ...item, ...values } : item))
      if (editing.name !== values.name) {
        updateCollection('products', (current) => current.map((product) => product.category === editing.name ? { ...product, category: values.name } : product))
      }
    }
    else updateCollection('categories', (current) => [{ ...values, id: makeDemoId('category') }, ...current])
    setDialogOpen(false)
    setEditing(null)
  }
  function remove() {
    const used = products.some((product) => product.category === deleting.name)
    updateCollection('categories', (current) => current.filter((item) => item.id !== deleting.id))
    if (used) {
      updateCollection('products', (current) => current.map((product) => product.category === deleting.name ? { ...product, category: 'Uncategorized' } : product))
      updateCollection('categories', (current) => current.some((item) => item.name === 'Uncategorized')
        ? current
        : [{ id: makeDemoId('category'), name: 'Uncategorized', description: 'Sample products without a selected category.', status: 'Active' }, ...current])
    }
    setDeleting(null)
  }

  return (
    <div className="admin-page">
      <AdminPageIntro title="Category management" description="Organize the sample parts catalog with local demo category changes." onAdd={() => { setEditing(null); setDialogOpen(true) }} addLabel="Add category" />
      <AdminListingControls query={list.query} onQueryChange={list.updateQuery} searchPlaceholder="Search categories" filters={[{ key: 'status', label: 'Status', options: ['Active', 'Inactive'], plural: 'statuses' }]} values={list.filterValues} onFilterChange={list.updateFilter} onClear={list.clearFilters} />
      <section className="admin-panel admin-list-panel">
        <div className="admin-panel-heading"><div><h3>Product categories <span className="admin-count">{list.filteredRows.length}</span></h3><p>Changes are stored only in this browser</p></div></div>
        <AdminDataTable rows={list.pageRows} columns={[
          { key: 'name', label: 'Category', render: (item) => <strong>{item.name}</strong> },
          { key: 'description', label: 'Description' },
          { key: 'status', label: 'Status', render: (item) => <AdminStatusBadge status={item.status} /> },
          { key: 'actions', label: 'Actions', render: (item) => <div className="admin-row-actions">
            <button type="button" className="admin-row-action" onClick={() => { setEditing(item); setDialogOpen(true) }}><Pencil size={15} />Edit</button>
            <button type="button" className="admin-row-action action-danger" onClick={() => setDeleting(item)}><Trash2 size={15} />Delete</button>
          </div> },
        ]} emptyTitle="No categories found" />
        <AdminPagination page={list.page} pageCount={list.pageCount} total={list.filteredRows.length} pageSize={list.pageSize} onPageChange={list.setPage} />
      </section>
      {dialogOpen && <AdminRecordDialog title={editing ? 'Edit category' : 'Add category'} fields={fields} record={editing} submitLabel={editing ? 'Save category' : 'Add category'} onSave={save} onClose={() => { setDialogOpen(false); setEditing(null) }} />}
      {deleting && <AdminConfirmDialog title="Delete sample category?" description={`“${deleting.name}” will be removed from the local category list.${products.some((product) => product.category === deleting.name) ? ' Its sample products will be moved to Uncategorized.' : ''}`} confirmLabel="Delete category" destructive onCancel={() => setDeleting(null)} onConfirm={remove} />}
    </div>
  )
}
