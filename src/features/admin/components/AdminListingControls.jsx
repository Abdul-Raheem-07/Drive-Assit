import { RotateCcw } from 'lucide-react'
import AdminSearch from './AdminSearch'

export default function AdminListingControls({ query, onQueryChange, filters = [], values, onFilterChange, onClear, searchPlaceholder }) {
  const hasFilters = Boolean(query) || Object.values(values || {}).some((value) => value !== 'all')
  return (
    <div className="admin-listing-controls">
      <AdminSearch value={query} onChange={onQueryChange} placeholder={searchPlaceholder} />
      {filters.map((filter) => (
        <label className="admin-filter-control" key={filter.key}>
          <span>{filter.label}</span>
          <select value={values[filter.key] || 'all'} onChange={(event) => onFilterChange(filter.key, event.target.value)}>
            <option value="all">All {filter.plural || `${filter.label.toLowerCase()}s`}</option>
            {filter.options.map((option) => {
              const value = typeof option === 'object' ? option.value : option
              const label = typeof option === 'object' ? option.label : option
              return <option key={value} value={value}>{label}</option>
            })}
          </select>
        </label>
      ))}
      {hasFilters && <button type="button" className="admin-clear-button" onClick={onClear}><RotateCcw size={15} /> Clear filters</button>}
    </div>
  )
}
