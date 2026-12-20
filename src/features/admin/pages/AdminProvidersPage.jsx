import { useState } from 'react'
import { Check, Eye, ShieldAlert, X } from 'lucide-react'
import AdminConfirmDialog from '../components/AdminConfirmDialog'
import AdminDataTable from '../components/AdminDataTable'
import AdminDialog from '../components/AdminDialog'
import AdminListingControls from '../components/AdminListingControls'
import AdminPageIntro from '../components/AdminPageIntro'
import AdminPagination from '../components/AdminPagination'
import AdminStatusBadge from '../components/AdminStatusBadge'
import useAdminList from '../hooks/useAdminList'
import { useAdminData } from '../context/AdminDataContext'
import { formatAdminPrice } from '../utils/adminHelpers'

export default function AdminProvidersPage() {
  const { providers, updateCollection } = useAdminData()
  const [selectedProvider, setSelectedProvider] = useState(null)
  const [confirmAction, setConfirmAction] = useState(null)
  const filters = [
    { key: 'category', label: 'Category', plural: 'categories', options: [...new Set(providers.map((provider) => provider.category).filter(Boolean))] },
    { key: 'approvalStatus', label: 'Approval', plural: 'statuses', options: ['Pending', 'Approved', 'Rejected', 'Suspended'] },
  ]
  const list = useAdminList(providers, { search: (provider) => `${provider.name} ${provider.category} ${provider.location} ${provider.contactEmail}`, filters })

  function setStatus(provider, approvalStatus, active = provider.active) {
    updateCollection('providers', (current) => current.map((item) => item.id === provider.id ? { ...item, approvalStatus, active } : item))
    setConfirmAction(null)
  }

  return (
    <div className="admin-page">
      <AdminPageIntro title="Provider management" description="Review provider profiles and change approval or activation status through the admin API." />
      <AdminListingControls query={list.query} onQueryChange={list.updateQuery} searchPlaceholder="Search provider or location" filters={filters} values={list.filterValues} onFilterChange={list.updateFilter} onClear={list.clearFilters} />
      <section className="admin-panel admin-list-panel">
        <div className="admin-panel-heading"><div><h3>Service providers <span className="admin-count">{list.filteredRows.length}</span></h3><p>Approval decisions are persisted by the backend</p></div></div>
        <AdminDataTable rows={list.pageRows} columns={[
          { key: 'name', label: 'Provider', render: (provider) => <div className="admin-person-cell">{provider.image ? <img className="admin-provider-avatar" src={provider.image} alt="" /> : <span className="admin-user-avatar">{provider.name.slice(0, 2)}</span>}<span><strong>{provider.name}</strong><small>{provider.location}</small></span></div> },
          { key: 'category', label: 'Primary category', render: (provider) => provider.serviceCategories?.length ? provider.serviceCategories.join(', ') : provider.category },
          { key: 'rating', label: 'Rating', render: (provider) => <span className="admin-rating">{provider.rating === '—' ? 'No ratings' : <>★ {provider.rating} <small>({provider.reviewCount})</small></>}</span> },
          { key: 'approvalStatus', label: 'Approval', render: (provider) => <AdminStatusBadge status={provider.approvalStatus} /> },
          { key: 'actions', label: 'Actions', render: (provider) => <div className="admin-row-actions">
            <button type="button" className="admin-row-action" onClick={() => setSelectedProvider(provider)}><Eye size={15} />View</button>
            {provider.approvalStatus === 'Pending' && <button type="button" className="admin-row-action action-success" onClick={() => setStatus(provider, 'Approved', true)}><Check size={15} />Approve</button>}
            {provider.approvalStatus === 'Pending' && <button type="button" className="admin-row-action action-danger" onClick={() => setConfirmAction({ provider, action: 'reject' })}><X size={15} />Reject</button>}
            {provider.approvalStatus === 'Approved' && <button type="button" className="admin-row-action" onClick={() => setStatus(provider, provider.active ? 'Suspended' : 'Approved', !provider.active)}><ShieldAlert size={15} />{provider.active ? 'Suspend' : 'Activate'}</button>}
            {provider.approvalStatus === 'Suspended' && <button type="button" className="admin-row-action action-success" onClick={() => setStatus(provider, 'Approved', true)}><Check size={15} />Activate</button>}
          </div> },
        ]} emptyTitle="No providers match these filters" />
        <AdminPagination page={list.page} pageCount={list.pageCount} total={list.filteredRows.length} pageSize={list.pageSize} onPageChange={list.setPage} />
      </section>
      {selectedProvider && (
        <AdminDialog title="Provider profile" onClose={() => setSelectedProvider(null)}>
          <div className="admin-provider-detail">
            {selectedProvider.image && <img src={selectedProvider.image} alt="" />}
            <h3>{selectedProvider.name}</h3><p>{selectedProvider.description}</p>
          </div>
          <div className="admin-detail-list">
            <p><span>Service categories</span><strong>{selectedProvider.serviceCategories?.join(', ') || selectedProvider.category}</strong></p>
            <p><span>Location</span><strong>{selectedProvider.location || '—'}</strong></p>
            <p><span>Address</span><strong>{selectedProvider.address || '—'}</strong></p>
            <p><span>Contact email</span><strong>{selectedProvider.contactEmail || '—'}</strong></p>
            <p><span>Contact phone</span><strong>{selectedProvider.contactPhone || '—'}</strong></p>
            <p><span>Rating</span><strong>{selectedProvider.rating === '—' ? 'No ratings' : `★ ${selectedProvider.rating} (${selectedProvider.reviewCount})`}</strong></p>
            <p><span>Starting price</span><strong>{formatAdminPrice(selectedProvider.startingPrice)}</strong></p>
            <p><span>Approval</span><AdminStatusBadge status={selectedProvider.approvalStatus} /></p>
            <p><span>Availability</span><AdminStatusBadge status={selectedProvider.active ? 'Active' : 'Inactive'} /></p>
          </div>
        </AdminDialog>
      )}
      {confirmAction && <AdminConfirmDialog title="Reject provider?" description={`This will mark ${confirmAction.provider.name} as rejected and deactivate the provider account.`} confirmLabel="Reject provider" destructive onCancel={() => setConfirmAction(null)} onConfirm={() => setStatus(confirmAction.provider, 'Rejected', false)} />}
    </div>
  )
}
