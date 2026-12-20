import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import Container from '../../../components/common/Container'
import { useAdminData } from '../../admin/context/AdminDataContext'
import EmptyState from '../components/EmptyState'
import ProductFilters from '../components/ProductFilters'
import ProductGrid from '../components/ProductGrid'
import ProductSearch from '../components/ProductSearch'
import { filterProducts } from '../utils/filterProducts'

const initialFilters = { category: '', brand: '', minPrice: '', maxPrice: '', inStock: false }

export default function PartsPage() {
  const { products, categories } = useAdminData()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [filters, setFilters] = useState(initialFilters)
  const [sort, setSort] = useState('featured')

  const brands = useMemo(() => [...new Set(products.map((product) => product.brand))].sort(), [products])
  const visibleProducts = useMemo(
    () => filterProducts(products, { search, filters, sort }),
    [filters, products, search, sort],
  )

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
  }, [searchParams])

  function clearFilters() {
    setSearch('')
    setFilters(initialFilters)
    setSort('featured')
    setSearchParams({}, { replace: true })
  }

  return (
    <Container className="store-page">
      <header className="store-page-heading">
        <div>
          <p className="eyebrow">Drive Assist parts store · Demo catalog</p>
          <h1>Parts for the road ahead</h1>
          <p>Explore sample automotive essentials. Listings, stock, and prices are for demonstration only.</p>
        </div>
        <ProductSearch value={search} onChange={setSearch} />
      </header>

      <div className="store-layout">
        <ProductFilters
          filters={filters}
          brands={brands}
          categories={categories.map((category) => category.name)}
          onChange={setFilters}
          onClear={clearFilters}
          resultCount={visibleProducts.length}
        />
        <section className="store-results" aria-label="Sample parts">
          <div className="store-results-toolbar">
            <p><strong>{visibleProducts.length}</strong> sample {visibleProducts.length === 1 ? 'part' : 'parts'}</p>
            <label>
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>Sort by</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products">
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="newest">Newest</option>
              </select>
            </label>
          </div>

          {visibleProducts.length ? (
            <ProductGrid products={visibleProducts} />
          ) : (
            <EmptyState
              title="No parts match those filters"
              description="Try a different search or clear your filters to explore the sample catalog."
              action={<button className="button button-secondary" type="button" onClick={clearFilters}>Clear filters</button>}
            />
          )}
        </section>
      </div>
    </Container>
  )
}
