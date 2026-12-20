import { Search } from 'lucide-react'

export default function ProductSearch({
  value,
  onChange,
  label = 'Search products by name',
  placeholder = 'Search parts by name',
}) {
  return (
    <label className="store-search">
      <Search size={18} aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  )
}
