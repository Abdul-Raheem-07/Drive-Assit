import { useEffect, useMemo, useState } from 'react'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import EmptyState from '../../parts/components/EmptyState'
import ProductSearch from '../../parts/components/ProductSearch'
import { listProviders, listServices } from '../api/directory'
import ProviderList from '../components/ProviderList'
import { filterProviders } from '../utils/filterDirectory'

export default function ProvidersPage() {
  const [providers, setProviders] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [minRating, setMinRating] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  useEffect(() => {
    let active = true
    Promise.all([listProviders({ per_page: 50 }), listServices({ per_page: 50 })])
      .then(([providerRecords, serviceRecords]) => {
        if (!active) return
        setProviders(providerRecords)
        setServices(serviceRecords)
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])
  const categories = useMemo(() => {
    const categoryMap = new Map()
    providers.forEach((provider) => provider.serviceCategories.forEach((item) => categoryMap.set(item.id, item.name)))
    return [...categoryMap].map(([id, name]) => ({ id, name })).sort((first, second) => first.name.localeCompare(second.name))
  }, [providers])
  const locations = useMemo(() => [...new Set(providers.map((provider) => provider.location).filter(Boolean))].sort(), [providers])
  const filteredProviders = useMemo(
    () => filterProviders(providers, { search, category, location, minRating, minPrice, maxPrice }, services),
    [category, location, search, minRating, minPrice, maxPrice, providers, services],
  )

  function clearFilters() {
    setSearch('')
    setCategory('')
    setLocation('')
    setMinRating('')
    setMinPrice('')
    setMaxPrice('')
  }

  if (loading) return <PageLoader />
  if (loadError) {
    return <Container className="service-page"><FormFeedback type="error">{loadError} Please check the backend connection and try again.</FormFeedback></Container>
  }

  return (
    <Container className="service-page">
      <header className="service-page-heading">
        <div>
          <p className="eyebrow">Local support · Approved providers</p>
          <h1>Meet the service providers</h1>
          <p>Provider records come from the backend. Any seeded demo profile is identified on its card.</p>
        </div>
        <ProductSearch value={search} onChange={setSearch} label="Search providers" placeholder="Search provider or service" />
      </header>

      <div className="provider-filters">
        <label className="store-filter-field"><span>Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="store-filter-field"><span>Location</span>
          <select value={location} onChange={(event) => setLocation(event.target.value)}>
            <option value="">All locations</option>
            {locations.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="store-filter-field"><span>Minimum rating</span>
          <select value={minRating} onChange={(event) => setMinRating(event.target.value)}>
            <option value="">Any rating</option>
            <option value="3">3+ stars</option>
            <option value="4">4+ stars</option>
            <option value="4.5">4.5+ stars</option>
          </select>
        </label>
        <label className="store-filter-field"><span>Starting price from (PKR)</span>
          <input type="number" min="0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} />
        </label>
        <label className="store-filter-field"><span>Starting price to (PKR)</span>
          <input type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
        </label>
        <button className="store-text-button provider-clear-button" type="button" onClick={clearFilters}>Clear filters</button>
      </div>
      <div className="service-results-toolbar provider-results-toolbar">
        <p><strong>{filteredProviders.length}</strong> approved providers</p>
        <span>Only approved, active providers are listed.</span>
      </div>
      {filteredProviders.length ? (
        <ProviderList providers={filteredProviders} />
      ) : (
        <EmptyState
          title="No providers found"
          description="Try a different search, category, or location."
          action={<button className="button button-secondary" type="button" onClick={clearFilters}>Clear filters</button>}
        />
      )}
    </Container>
  )
}
