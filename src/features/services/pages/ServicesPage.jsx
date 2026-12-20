import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import EmptyState from '../../parts/components/EmptyState'
import ProductSearch from '../../parts/components/ProductSearch'
import { listServiceCategories, listServices } from '../api/directory'
import ServiceFilters from '../components/ServiceFilters'
import ServiceGrid from '../components/ServiceGrid'
import { filterServices } from '../utils/filterDirectory'

const initialFilters = { category: '', location: '' }

function findCategory(value, services) {
  return services.find((service) => service.category.toLowerCase() === value?.toLowerCase()
    || service.name.toLowerCase() === value?.toLowerCase())?.category || ''
}

export default function ServicesPage() {
  const [services, setServices] = useState([])
  const [categoryNames, setCategoryNames] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [filters, setFilters] = useState({
    category: '',
    location: '',
  })
  const [sort, setSort] = useState('popular')

  useEffect(() => {
    let active = true
    Promise.all([listServices({ per_page: 50 }), listServiceCategories()])
      .then(([serviceRecords, categories]) => {
        if (!active) return
        setServices(serviceRecords)
        setCategoryNames(categories.map((category) => category.name))
        setFilters((current) => ({
          ...current,
          category: findCategory(searchParams.get('category'), serviceRecords),
        }))
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
    setFilters((current) => ({
      ...current,
      category: findCategory(searchParams.get('category'), services),
    }))
  }, [searchParams, services])

  const locations = useMemo(() => [...new Set(services.flatMap((service) => service.locations))].sort(), [services])
  const categories = useMemo(
    () => categoryNames.length ? categoryNames : [...new Set(services.map((service) => service.category))].sort(),
    [categoryNames, services],
  )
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

  if (loading) return <PageLoader />

  if (loadError) {
    return <Container className="service-page"><FormFeedback type="error">{loadError} Please check the backend connection and try again.</FormFeedback></Container>
  }

  return (
    <Container className="service-page">
      <header className="service-page-heading">
        <div>
          <p className="eyebrow">Drive Assist services · Demo catalogue</p>
          <h1>Find care for every mile</h1>
          <p>Explore backend-listed services and approved providers. Seeded catalogue entries are marked as demo content.</p>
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
        <section className="service-listing-results" aria-label="Services">
          <div className="service-results-toolbar">
            <p><strong>{visibleServices.length}</strong> services</p>
            <label>Sort by
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort services">
                <option value="popular">Recommended</option>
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
