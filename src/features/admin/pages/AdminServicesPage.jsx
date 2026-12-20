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
import { formatAdminPrice, makeDemoId } from '../utils/adminHelpers'

const fields = [
  { name: 'name', label: 'Service name', required: true },
  { name: 'categoryId', label: 'Category', type: 'select', required: true, options: [] },
  { name: 'description', label: 'Description', type: 'textarea', required: true },
  { name: 'startingPrice', label: 'Starting price (Rs.)', type: 'number', required: true, min: 0 },
  { name: 'duration', label: 'Estimated duration', required: true, placeholder: 'e.g. 45-90 minutes' },
  { name: 'status', label: 'Availability', type: 'select', required: true, options: ['Available', 'Unavailable'], defaultValue: 'Available' },
]

export default function AdminServicesPage() {
  const { services, serviceCategories, updateCollection } = useAdminData()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const categories = [...new Set(services.map((service) => service.category).filter(Boolean))]
  const filters = [
    { key: 'category', label: 'Category', options: categories, plural: 'categories' },
    { key: 'status', label: 'Availability', options: ['Available', 'Unavailable'], plural: 'statuses' },
  ]
  const list = useAdminList(services, { search: (service) => `${service.name} ${service.category} ${service.description}`, filters })

  function save(values) {
    if (editing) updateCollection('services', (current) => current.map((item) => item.id === editing.id ? { ...item, ...values, startingPrice: Number(values.startingPrice) } : item))
    else updateCollection('services', (current) => [{ ...values, id: makeDemoId('service'), startingPrice: Number(values.startingPrice), image: '', popularity: 0, locations: [], providerIds: [], features: [] }, ...current])
    setDialogOpen(false)
    setEditing(null)
  }
  function remove() {
    updateCollection('services', (current) => current.filter((item) => item.id !== deleting.id))
    setDeleting(null)
  }

  return (
    <div className="admin-page">
      <AdminPageIntro title="Service management" description="Manage services, pricing, duration and availability through the backend." onAdd={() => { setEditing(null); setDialogOpen(true) }} addLabel="Add service" />
      <AdminListingControls query={list.query} onQueryChange={list.updateQuery} searchPlaceholder="Search services" filters={filters} values={list.filterValues} onFilterChange={list.updateFilter} onClear={list.clearFilters} />
      <section className="admin-panel admin-list-panel">
        <div className="admin-panel-heading"><div><h3>Services <span className="admin-count">{list.filteredRows.length}</span></h3><p>Availability changes are persisted by the API</p></div></div>
        <AdminDataTable rows={list.pageRows} columns={[
          { key: 'name', label: 'Service', render: (service) => <span><strong>{service.name}</strong><small className="admin-cell-subtitle">{service.description}</small></span> },
          { key: 'category', label: 'Category' },
          { key: 'startingPrice', label: 'Starting price', render: (service) => formatAdminPrice(service.startingPrice) },
          { key: 'duration', label: 'Duration' },
          { key: 'status', label: 'Availability', render: (service) => <AdminStatusBadge status={service.status} /> },
          { key: 'actions', label: 'Actions', render: (service) => <div className="admin-row-actions">
            <button type="button" className="admin-row-action" onClick={() => { setEditing(service); setDialogOpen(true) }}><Pencil size={15} />Edit</button>
            <button type="button" className="admin-row-action action-danger" onClick={() => setDeleting(service)}><Trash2 size={15} />Deactivate</button>
          </div> },
        ]} emptyTitle="No services match these filters" />
        <AdminPagination page={list.page} pageCount={list.pageCount} total={list.filteredRows.length} pageSize={list.pageSize} onPageChange={list.setPage} />
      </section>
      {dialogOpen && <AdminRecordDialog title={editing ? 'Edit service' : 'Add service'} fields={fields.map((field) => field.name === 'categoryId' ? { ...field, options: serviceCategories.map((category) => ({ value: category.id, label: category.name })) } : field)} record={editing} submitLabel={editing ? 'Save service' : 'Add service'} onSave={save} onClose={() => { setDialogOpen(false); setEditing(null) }} wide />}
      {deleting && <AdminConfirmDialog title="Deactivate service?" description={`“${deleting.name}” will be marked unavailable. Existing booking history will be preserved.`} confirmLabel="Deactivate service" destructive onCancel={() => setDeleting(null)} onConfirm={remove} />}
    </div>
  )
}
