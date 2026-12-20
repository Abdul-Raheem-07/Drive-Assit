import { Search } from 'lucide-react'

export default function AdminSearch({ value, onChange, placeholder = 'Search records', label = 'Search records' }) {
  return (
    <label className="admin-search">
      <Search size={17} aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  )
}
