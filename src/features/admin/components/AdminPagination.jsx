import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function AdminPagination({ page, pageCount, total, pageSize, onPageChange }) {
  if (total <= pageSize) return null
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  return (
    <div className="admin-pagination">
      <span>Showing <strong>{start}–{end}</strong> of <strong>{total}</strong></span>
      <div>
        <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page"><ChevronLeft size={17} /> Previous</button>
        <span className="admin-page-count">Page {page} of {pageCount}</span>
        <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= pageCount} aria-label="Next page">Next <ChevronRight size={17} /></button>
      </div>
    </div>
  )
}
