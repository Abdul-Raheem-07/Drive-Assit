import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import { useAdminData } from '../../admin/context/AdminDataContext'
import EmptyState from '../../parts/components/EmptyState'
import ProductSearch from '../../parts/components/ProductSearch'
import ServiceFilters from '../components/ServiceFilters'
import ServiceGrid from '../components/ServiceGrid'
import { filterServices } from '../utils/filterDirectory'

const initialFilters = { category: '', location: '' }

function findCategory(value, services) {
  return services.find((service) => service.category.toLowerCase() === value?.toLowerCase()
    || service.name.toLowerCase() === value?.toLowerCase())?.category || ''
}

export default function ServicesPage() {
  const { services: allServices } = useAdminData()
  const services = allServices.filter((service) => service.status !== 'Unavailable')
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [filters, setFilters] = useState({
    category: findCategory(searchParams.get('category'), services),
    location: '',
  })
  const [sort, setSort] = useState('popular')

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
    setFilters((current) => ({
      ...current,
      category: findCategory(searchParams.get('category'), services),
    }))
  }, [searchParams])

  const locations = useMemo(() => [...new Set(services.flatMap((service) => service.locations))].sort(), [services])
  const categories = useMemo(() => [...new Set(services.map((service) => service.category))].sort(), [services])
  const visibleServices = useMemo(
    () => filterServices(services, { search, ...filters, sort }),
    [filters, search, services, sort],
  )

  function clearFilters() {
    setSearch('')
    setFilters(initialFilters)
    setSort('popular')
    setSearchParams({}, { replace: true })
  }

  return (
    <Container className="service-page">
      <header className="service-page-heading">
        <div>
          <p className="eyebrow">Drive Assist services · Sample directory</p>
          <h1>Find care for every mile</h1>
          <p>Explore sample automotive services and providers. Prices and appointment details are for demonstration only.</p>
        </div>
        <div className="service-heading-actions">
          <ProductSearch value={search} onChange={setSearch} label="Search services" placeholder="Search automotive services" />
          <Link className="button button-secondary" to="/providers">Browse providers</Link>
        </div>
      </header>

      <div className="service-listing-layout">
        <ServiceFilters
          categories={categories}
          locations={locations}
          values={filters}
          onChange={setFilters}
          onClear={clearFilters}
          resultCount={visibleServices.length}
        />
        <section className="service-listing-results" aria-label="Sample services">
          <div className="service-results-toolbar">
            <p><strong>{visibleServices.length}</strong> sample services</p>
            <label>Sort by
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort services">
                <option value="popular">Popularity (sample)</option>
                <option value="price">Price: low to high</option>
              </select>
            </label>
          </div>
          {visibleServices.length ? (
            <ServiceGrid services={visibleServices} />
          ) : (
            <EmptyState
              title="No services found"
              description="Try another search or clear the selected category and location filters."
              action={<button className="button button-secondary" type="button" onClick={clearFilters}>Clear filters</button>}
            />
          )}
        </section>
      </div>
    </Container>
  )
}
