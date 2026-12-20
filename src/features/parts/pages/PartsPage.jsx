import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import { useAdminData } from '../../admin/context/AdminDataContext'
import { searchProducts } from '../api/catalog'
import EmptyState from '../components/EmptyState'
import ProductFilters from '../components/ProductFilters'
import ProductGrid from '../components/ProductGrid'
import ProductSearch from '../components/ProductSearch'

const initialFilters = { category: '', brand: '', minPrice: '', maxPrice: '', inStock: false }

export default function PartsPage() {
  const { categories } = useAdminData()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [filters, setFilters] = useState(initialFilters)
  const [sort, setSort] = useState('featured')
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const brands = [...new Set(products.map((product) => product.brand).filter(Boolean))].sort()

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
  }, [searchParams])

  useEffect(() => {
    let active = true
    const categoryId = categories.find((category) => category.name === filters.category)?.id
    const sortValues = { featured: 'featured', 'price-low': 'price_asc', 'price-high': 'price_desc', newest: 'newest' }
    setLoading(true)
    setError('')
    searchProducts({
      search,
      category: categoryId,
      brand: filters.brand,
      min_price: filters.minPrice,
      max_price: filters.maxPrice,
      in_stock: filters.inStock ? true : undefined,
      sort: sortValues[sort],
      page,
      per_page: 12,
    })
      .then((payload) => {
        if (!active) return
        setProducts((payload?.data || []).map((product) => ({
          ...product,
          price: Number(product.price),
          categoryId: product.category_id,
          image: product.image || product.image_url || '',
          featured: Boolean(product.featured),
        })))
        setTotal(payload?.meta?.pagination?.total ?? payload?.meta?.total ?? 0)
        setLastPage(payload?.meta?.pagination?.last_page ?? payload?.meta?.last_page ?? 1)
      })
      .catch((requestError) => {
        if (active) {
          setProducts([])
          setTotal(0)
          setError(requestError.message)
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [categories, filters, page, search, sort])

  function clearFilters() {
    setSearch('')
    setFilters(initialFilters)
    setSort('featured')
    setPage(1)
    setSearchParams({}, { replace: true })
  }

  return (
    <Container className="store-page">
      <header className="store-page-heading">
        <div>
          <p className="eyebrow">Drive Assist parts store</p>
          <h1>Parts for the road ahead</h1>
          <p>Browse backend-listed automotive parts. Demo catalogue records are clearly identified.</p>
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
          resultCount={total}
        />
        <section className="store-results" aria-label="Parts">
          <div className="store-results-toolbar">
            <p><strong>{total}</strong> {total === 1 ? 'part' : 'parts'}</p>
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

          {error && <FormFeedback type="error">{error}</FormFeedback>}
          {loading ? <PageLoader /> : products.length ? (
            <ProductGrid products={products} />
          ) : (
            <EmptyState
              title="No parts match those filters"
              description={error ? 'The parts catalog could not be loaded from the backend.' : 'Try a different search or clear your filters.'}
              action={<button className="button button-secondary" type="button" onClick={clearFilters}>Clear filters</button>}
            />
          )}
          {!loading && lastPage > 1 && <div className="store-results-toolbar" aria-label="Product pages">
            <button className="button button-secondary" type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button>
            <span>Page {page} of {lastPage}</span>
            <button className="button button-secondary" type="button" disabled={page >= lastPage} onClick={() => setPage((current) => current + 1)}>Next</button>
          </div>}
        </section>
      </div>
    </Container>
  )
}
