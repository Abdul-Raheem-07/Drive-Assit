import { useState } from 'react'
import { Eye, Pencil, ToggleLeft, ToggleRight } from 'lucide-react'
import AdminDataTable from '../components/AdminDataTable'
import AdminDialog from '../components/AdminDialog'
import AdminListingControls from '../components/AdminListingControls'
import AdminPageIntro from '../components/AdminPageIntro'
import AdminPagination from '../components/AdminPagination'
import AdminRecordDialog from '../components/AdminRecordDialog'
import AdminStatusBadge from '../components/AdminStatusBadge'
import useAdminList from '../hooks/useAdminList'
import { useAdminData } from '../context/AdminDataContext'
import { formatAdminDate } from '../utils/adminHelpers'

const filters = [
  { key: 'role', label: 'Role', options: ['Customer', 'Provider', 'Admin'], plural: 'roles' },
  { key: 'status', label: 'Status', options: ['Active', 'Inactive', 'Pending'], plural: 'statuses' },
]
const fields = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone' },
  { name: 'status', label: 'Account status', type: 'select', required: true, options: ['Active', 'Inactive'] },
]

export default function AdminUsersPage() {
  const { users, updateCollection } = useAdminData()
  const [dialogUser, setDialogUser] = useState(null)
  const [editing, setEditing] = useState(false)
  const list = useAdminList(users, { search: (user) => `${user.name} ${user.email} ${user.id}`, filters })

  function saveUser(values) {
    updateCollection('users', (current) => current.map((user) => user.id === dialogUser.id ? { ...user, ...values } : user))
    setDialogUser(null)
  }
  function toggleStatus(user) {
    updateCollection('users', (current) => current.map((entry) => entry.id === user.id ? { ...entry, status: entry.status === 'Active' ? 'Inactive' : 'Active' } : entry))
  }

  return (
    <div className="admin-page">
      <AdminPageIntro title="User management" description="Manage backend customer, provider and admin accounts. Role changes are intentionally not available here." />
      <AdminListingControls query={list.query} onQueryChange={list.updateQuery} searchPlaceholder="Search name or email" filters={filters} values={list.filterValues} onFilterChange={list.updateFilter} onClear={list.clearFilters} />
      <section className="admin-panel admin-list-panel">
        <div className="admin-panel-heading"><div><h3>Users <span className="admin-count">{list.filteredRows.length}</span></h3><p>Account status changes revoke tokens when deactivated</p></div></div>
        <AdminDataTable rows={list.pageRows} columns={[
          { key: 'name', label: 'User', render: (user) => <div className="admin-person-cell"><span className="admin-user-avatar">{user.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><span><strong>{user.name}</strong><small>{user.email}</small></span></div> },
          { key: 'role', label: 'Role' },
          { key: 'joinedAt', label: 'Joined', render: (user) => formatAdminDate(user.joinedAt) },
          { key: 'status', label: 'Status', render: (user) => <AdminStatusBadge status={user.status} /> },
          { key: 'actions', label: 'Actions', render: (user) => <div className="admin-row-actions">
            <button type="button" className="admin-row-action" onClick={() => { setDialogUser(user); setEditing(false) }}><Eye size={15} />View</button>
            <button type="button" className="admin-row-action" onClick={() => { setDialogUser(user); setEditing(true) }}><Pencil size={15} />Edit</button>
            <button type="button" className="admin-row-action" onClick={() => toggleStatus(user)}>{user.status === 'Active' ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}{user.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
          </div> },
        ]} emptyTitle="No users match these filters" />
        <AdminPagination page={list.page} pageCount={list.pageCount} total={list.filteredRows.length} pageSize={list.pageSize} onPageChange={list.setPage} />
      </section>
      {dialogUser && (editing ? (
        <AdminRecordDialog title="Edit user" fields={fields} record={dialogUser} submitLabel="Save changes" onSave={saveUser} onClose={() => setDialogUser(null)} />
      ) : (
        <AdminDialog title="User details" onClose={() => setDialogUser(null)}>
          <div className="admin-detail-list">
            <p><span>Name</span><strong>{dialogUser.name}</strong></p><p><span>Email</span><strong>{dialogUser.email}</strong></p>
            <p><span>Account type</span><strong>{dialogUser.role}</strong></p><p><span>Status</span><AdminStatusBadge status={dialogUser.status} /></p>
            <p><span>Phone</span><strong>{dialogUser.phone || '—'}</strong></p>
            <p><span>Registration date</span><strong>{formatAdminDate(dialogUser.joinedAt)}</strong></p>
          </div>
        </AdminDialog>
      ))}
    </div>
  )
}
