export default function ServiceFilters({ categories, locations, values, onChange, onClear, resultCount }) {
  return (
    <section className="service-filter-panel" aria-label="Service filters">
      <div className="service-filter-heading">
        <div><h2>Find a service</h2><p>{resultCount} sample options</p></div>
        <button className="store-text-button" type="button" onClick={onClear}>Clear</button>
      </div>
      <label className="store-filter-field">
        <span>Category</span>
        <select value={values.category} onChange={(event) => onChange((current) => ({ ...current, category: event.target.value }))}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
      </label>
      <label className="store-filter-field">
        <span>Location</span>
        <select value={values.location} onChange={(event) => onChange((current) => ({ ...current, location: event.target.value }))}>
          <option value="">All sample locations</option>
          {locations.map((location) => <option key={location} value={location}>{location}</option>)}
        </select>
      </label>
    </section>
  )
}
