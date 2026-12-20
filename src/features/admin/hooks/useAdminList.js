import { useMemo, useState } from 'react'

export default function useAdminList(rows, { search = (row) => Object.values(row).join(' '), filters = [], pageSize = 6 } = {}) {
  const [query, setQuery] = useState('')
  const [filterValues, setFilterValues] = useState({})
  const [page, setPage] = useState(1)
  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return rows.filter((row) => {
      if (normalizedQuery && !String(search(row)).toLowerCase().includes(normalizedQuery)) return false
      return filters.every((filter) => {
        const selected = filterValues[filter.key]
        return !selected || selected === 'all' || String(filter.getValue ? filter.getValue(row) : row[filter.key]) === selected
      })
    })
  }, [rows, query, filterValues, filters, search])

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize)

  function updateQuery(value) {
    setQuery(value)
    setPage(1)
  }
  function updateFilter(key, value) {
    setFilterValues((current) => ({ ...current, [key]: value }))
    setPage(1)
  }
  function clearFilters() {
    setQuery('')
    setFilterValues({})
    setPage(1)
  }

  return {
    query, updateQuery, filterValues, updateFilter, clearFilters, filteredRows, pageRows,
    page: safePage, pageCount, pageSize, setPage,
  }
}
