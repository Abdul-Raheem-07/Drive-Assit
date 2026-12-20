import AdminEmptyState from './AdminEmptyState'

export default function AdminDataTable({ columns, rows, rowKey = 'id', emptyTitle, emptyDescription }) {
  if (!rows.length) return <AdminEmptyState title={emptyTitle} description={emptyDescription} />

  return (
    <div className="admin-table-scroll">
      <table className="admin-data-table">
        <thead><tr>{columns.map((column) => <th key={column.key} scope="col">{column.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((column) => (
                <td key={column.key} data-label={column.label}>
                  {column.render ? column.render(row) : row[column.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
