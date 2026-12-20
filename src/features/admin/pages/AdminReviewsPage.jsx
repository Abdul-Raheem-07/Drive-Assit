import { useState } from 'react'
import { Eye, EyeOff, Trash2 } from 'lucide-react'
import AdminConfirmDialog from '../components/AdminConfirmDialog'
import AdminDataTable from '../components/AdminDataTable'
import AdminDialog from '../components/AdminDialog'
import AdminListingControls from '../components/AdminListingControls'
import AdminPageIntro from '../components/AdminPageIntro'
import AdminPagination from '../components/AdminPagination'
import AdminStatusBadge from '../components/AdminStatusBadge'
import useAdminList from '../hooks/useAdminList'
import { useAdminData } from '../context/AdminDataContext'
import { formatAdminDate } from '../utils/adminHelpers'

const ratingFilters = [{ key: 'rating', label: 'Rating', plural: 'ratings', options: [5, 4, 3, 2, 1] }]

export default function AdminReviewsPage() {
  const { reviews, updateCollection } = useAdminData()
  const [selected, setSelected] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const list = useAdminList(reviews, { search: (review) => `${review.customer} ${review.providerName} ${review.comment}`, filters: ratingFilters })

  function toggleVisibility(review) {
    updateCollection('reviews', (current) => current.map((item) => item.id === review.id ? { ...item, visible: !item.visible } : item))
  }
  function remove() {
    updateCollection('reviews', (current) => current.filter((item) => item.id !== deleting.id))
    setDeleting(null)
  }

  return (
    <div className="admin-page">
      <AdminPageIntro title="Review management" description="Moderate fictional sample reviews. Hide and delete actions affect this browser's demo data only." />
      <AdminListingControls query={list.query} onQueryChange={list.updateQuery} searchPlaceholder="Search customer, provider or review" filters={ratingFilters} values={list.filterValues} onFilterChange={list.updateFilter} onClear={list.clearFilters} />
      <section className="admin-panel admin-list-panel">
        <div className="admin-panel-heading"><div><h3>Reviews <span className="admin-count">{list.filteredRows.length}</span></h3><p>Ratings and review content are sample demonstration data</p></div></div>
        <AdminDataTable rows={list.pageRows} columns={[
          { key: 'customer', label: 'Customer', render: (review) => <strong>{review.customer}</strong> },
          { key: 'providerName', label: 'Provider' },
          { key: 'rating', label: 'Sample rating', render: (review) => <span className="admin-rating">★ {review.rating} / 5</span> },
          { key: 'comment', label: 'Review', render: (review) => <span className="admin-review-snippet">{review.comment}</span> },
          { key: 'date', label: 'Date', render: (review) => formatAdminDate(review.date) },
          { key: 'visible', label: 'Visibility', render: (review) => <AdminStatusBadge status={review.visible ? 'Visible' : 'Hidden'} /> },
          { key: 'actions', label: 'Actions', render: (review) => <div className="admin-row-actions">
            <button type="button" className="admin-row-action" onClick={() => setSelected(review)}><Eye size={15} />View</button>
            <button type="button" className="admin-row-action" onClick={() => toggleVisibility(review)}>{review.visible ? <EyeOff size={15} /> : <Eye size={15} />}{review.visible ? 'Hide' : 'Unhide'}</button>
            <button type="button" className="admin-row-action action-danger" onClick={() => setDeleting(review)}><Trash2 size={15} />Delete</button>
          </div> },
        ]} emptyTitle="No reviews match these filters" />
        <AdminPagination page={list.page} pageCount={list.pageCount} total={list.filteredRows.length} pageSize={list.pageSize} onPageChange={list.setPage} />
      </section>
      {selected && <AdminDialog title="Sample review details" onClose={() => setSelected(null)}>
        <div className="admin-detail-list">
          <p><span>Customer</span><strong>{selected.customer}</strong></p><p><span>Provider</span><strong>{selected.providerName}</strong></p>
          <p><span>Sample rating</span><strong>★ {selected.rating} / 5</strong></p><p><span>Date</span><strong>{formatAdminDate(selected.date)}</strong></p>
          <p className="admin-detail-full"><span>Review text</span><strong>{selected.comment}</strong></p>
        </div>
      </AdminDialog>}
      {deleting && <AdminConfirmDialog title="Delete sample review?" description={`The review by ${deleting.customer} will be removed from this browser's demo list.`} confirmLabel="Delete review" destructive onCancel={() => setDeleting(null)} onConfirm={remove} />}
    </div>
  )
}
