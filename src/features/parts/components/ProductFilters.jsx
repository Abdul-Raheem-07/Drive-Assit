export default function ProductFilters({ filters, brands, categories, onChange, onClear, resultCount }) {
  function set(name, value) {
    onChange((current) => ({ ...current, [name]: value }))
  }

  return (
    <section className="store-filter-panel" aria-label="Product filters">
      <div className="store-filter-heading">
        <div>
          <h2>Filter parts</h2>
          <p>{resultCount} sample {resultCount === 1 ? 'item' : 'items'}</p>
        </div>
        <button className="store-text-button" type="button" onClick={onClear}>Clear filters</button>
      </div>

      <label className="store-filter-field">
        <span>Category</span>
        <select value={filters.category} onChange={(event) => set('category', event.target.value)}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
      </label>

      <label className="store-filter-field">
        <span>Brand</span>
        <select value={filters.brand} onChange={(event) => set('brand', event.target.value)}>
          <option value="">All brands</option>
          {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
        </select>
      </label>

      <fieldset className="store-filter-field store-price-filter">
        <legend>Price range (PKR)</legend>
        <div>
          <label>
            <span className="visually-hidden">Minimum price</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Min"
              value={filters.minPrice}
              onChange={(event) => set('minPrice', event.target.value)}
            />
          </label>
          <span aria-hidden="true">to</span>
          <label>
            <span className="visually-hidden">Maximum price</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Max"
              value={filters.maxPrice}
              onChange={(event) => set('maxPrice', event.target.value)}
            />
          </label>
        </div>
      </fieldset>

      <label className="store-filter-check">
        <input
          type="checkbox"
          checked={filters.inStock}
          onChange={(event) => set('inStock', event.target.checked)}
        />
        <span>In stock only</span>
      </label>
    </section>
  )
}
