import { useMemo, useState } from 'react'
import Container from '../../../components/common/Container'
import { useAdminData } from '../../admin/context/AdminDataContext'
import EmptyState from '../../parts/components/EmptyState'
import ProductSearch from '../../parts/components/ProductSearch'
import ProviderList from '../components/ProviderList'
import { filterProviders } from '../utils/filterDirectory'

export default function ProvidersPage() {
  const { providers: allProviders, services } = useAdminData()
  const providers = allProviders.filter((provider) => provider.active !== false && provider.approvalStatus === 'Approved')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const categories = useMemo(() => [...new Set(providers.map((provider) => provider.category))].sort(), [])
  const locations = useMemo(() => [...new Set(providers.map((provider) => provider.location))].sort(), [])
  const filteredProviders = useMemo(
    () => filterProviders(providers, { search, category, location }, services),
    [category, location, search, providers, services],
  )

  function clearFilters() {
    setSearch('')
    setCategory('')
    setLocation('')
  }

  return (
    <Container className="service-page">
      <header className="service-page-heading">
        <div>
          <p className="eyebrow">Local support · Fictional sample providers</p>
          <h1>Meet the service providers</h1>
          <p>Explore fictional automotive businesses. Ratings, availability, contacts, and prices are demo content.</p>
        </div>
        <ProductSearch value={search} onChange={setSearch} label="Search providers" placeholder="Search provider or service" />
      </header>

      <div className="provider-filters">
        <label className="store-filter-field"><span>Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="store-filter-field"><span>Location (sample)</span>
          <select value={location} onChange={(event) => setLocation(event.target.value)}>
            <option value="">All locations</option>
            {locations.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <button className="store-text-button provider-clear-button" type="button" onClick={clearFilters}>Clear filters</button>
      </div>
      <div className="service-results-toolbar provider-results-toolbar">
        <p><strong>{filteredProviders.length}</strong> sample providers</p>
        <span>Ratings shown are sample data</span>
      </div>
      {filteredProviders.length ? (
        <ProviderList providers={filteredProviders} />
      ) : (
        <EmptyState
          title="No providers found"
          description="Try a different search, category, or sample location."
          action={<button className="button button-secondary" type="button" onClick={clearFilters}>Clear filters</button>}
        />
      )}
    </Container>
  )
}
