import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, BatteryCharging, Check, Search, ShieldCheck, Wrench } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import Container from '../components/common/Container'
import FormFeedback from '../components/auth/FormFeedback'
import SectionHeading from '../components/common/SectionHeading'
import ProductCard from '../components/home/ProductCard'
import ProviderCard from '../components/home/ProviderCard'
import ServiceCard from '../components/home/ServiceCard'
import { useAdminData } from '../features/admin/context/AdminDataContext'
import { listProviders, listServices } from '../features/services/api/directory'
import { matchesSearchText } from '../utils/searchText'
import { serviceCategories } from '../data/homeData'

export default function HomePage() {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const { products } = useAdminData()
  const [services, setServices] = useState([])
  const [providers, setProviders] = useState([])
  const [directoryError, setDirectoryError] = useState('')
  const [directoryLoading, setDirectoryLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([listServices({ per_page: 50 }), listProviders({ per_page: 50 })])
      .then(([serviceRecords, providerRecords]) => {
        if (!active) return
        setServices(serviceRecords)
        setProviders(providerRecords)
      })
      .catch((error) => {
        if (active) setDirectoryError(error.message)
      })
      .finally(() => {
        if (active) setDirectoryLoading(false)
      })
    return () => { active = false }
  }, [])
  const featuredParts = useMemo(() => ['brake-pad-set', 'engine-air-filter', 'led-headlight-kit', 'all-season-tyre']
    .map((productId) => products.find((product) => product.id === productId))
    .filter(Boolean), [products])
  const featuredProviders = providers.slice(0, 3)
  const visibleServiceCategories = serviceCategories.filter((category) => services.some((service) => (
    service.status !== 'Unavailable' && service.name.toLowerCase() === category.name.toLowerCase()
  )))

  function handleSearch(event) {
    event.preventDefault()
    const query = search.trim()
    if (!query) {
      navigate('/services')
      return
    }

    const serviceMatch = services.some((service) => service.status !== 'Unavailable'
      && matchesSearchText(`${service.name} ${service.category} ${service.description}`, query))
    const productMatch = products.some((product) => matchesSearchText(`${product.name} ${product.brand} ${product.category}`, query))
    const destination = serviceMatch || !productMatch ? '/services' : '/parts'
    navigate(`${destination}?q=${encodeURIComponent(query)}`)
  }

  return (
    <>
      <section className="hero-section">
        <Container className="hero-grid">
          <div className="hero-content">
            <p className="eyebrow"><span className="eyebrow-dot" /> Your car, taken care of</p>
            <h1>Everything your car needs, <span>all in one place.</span></h1>
            <p className="hero-description">Find the parts, people, and services that keep every journey moving.</p>
            <form className="hero-search" onSubmit={handleSearch} role="search">
              <Search size={19} aria-hidden="true" />
              <label className="visually-hidden" htmlFor="home-search">Search services or spare parts</label>
              <input
                id="home-search"
                className="search-input"
                type="search"
                placeholder="Try “tyre repair” or “brake pads”"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button className="button button-primary search-submit" type="submit">Search</button>
            </form>
            <div className="hero-proof">
              <span><Check size={15} aria-hidden="true" /> Services made simpler</span>
              <span><Check size={15} aria-hidden="true" /> One place to start</span>
            </div>
          </div>
          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1400&q=85"
              alt="Modern car ready for the road"
              fetchPriority="high"
            />
            <div className="hero-image-caption">
              <span className="caption-icon"><ShieldCheck size={19} aria-hidden="true" /></span>
              <span><strong>Drive with confidence</strong><small>Support for every mile</small></span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </div>
            <span className="hero-photo-index">01 <span>/ 03</span></span>
          </div>
        </Container>
      </section>

      <section className="section categories-section">
        <Container>
          <SectionHeading
            eyebrow="Find what you need"
            title="A little help goes a long way"
            description="From everyday upkeep to roadside support, start with the service that fits."
            linkTo="/services"
            linkLabel="Explore services"
          />
          <div className="service-grid">
            {visibleServiceCategories.map((service) => <ServiceCard key={service.name} {...service} />)}
          </div>
          {directoryLoading && <p className="provider-demo-note">Loading the service catalogue…</p>}
          {directoryError && <FormFeedback type="error">{directoryError} Service listings may be unavailable until the backend reconnects.</FormFeedback>}
        </Container>
      </section>

      <section className="section section-muted">
        <Container>
          <SectionHeading
            eyebrow="Parts for the road ahead"
            title="Featured spare parts"
            description="Browse sample automotive parts with demonstration prices and stock information."
            linkTo="/parts"
            linkLabel="View all parts"
          />
          <div className="product-grid">
            {featuredParts.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </Container>
      </section>

      <section className="section providers-section">
        <Container>
          <SectionHeading
            eyebrow="Local support"
            title="Popular service providers"
            description="Explore approved provider profiles and their listed services."
            linkTo="/providers"
            linkLabel="Browse providers"
          />
          {featuredProviders.length
            ? <div className="provider-grid">{featuredProviders.map((provider) => <ProviderCard key={provider.id} provider={provider} />)}</div>
            : <p className="provider-demo-note">{directoryLoading
              ? 'Loading approved provider profiles…'
              : directoryError ? 'Provider listings could not be loaded.' : 'No approved providers are currently listed.'}</p>}
        </Container>
      </section>

      <section className="ev-promo-section">
        <Container className="ev-promo-content">
          <div className="ev-promo-copy">
            <p className="eyebrow">A new way to move</p>
            <h2>Make your next stop a charge forward.</h2>
            <p>Explore EV charging and essential vehicle services, all from one starting point.</p>
            <Button to="/services" variant="light">Explore EV services <ArrowRight size={16} aria-hidden="true" /></Button>
            <span className="promo-footnote"><BatteryCharging size={15} aria-hidden="true" /> Sample EV service listings are available</span>
          </div>
          <div className="ev-promo-image">
            <img src="https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1000&q=80" alt="Modern vehicle on the road" loading="lazy" />
            <span className="promo-image-tag"><BatteryCharging size={16} aria-hidden="true" /> Electric, made easier</span>
          </div>
        </Container>
      </section>

      <section className="section compare-section">
        <Container className="compare-content">
          <div className="compare-icon"><Wrench size={24} aria-hidden="true" /></div>
          <div className="compare-copy">
            <p className="eyebrow">Your next vehicle</p>
            <h2>Choosing your next car?</h2>
            <p>Put the details side by side and make a choice that feels right for you.</p>
          </div>
          <Button to="/compare">Compare cars <ArrowRight size={16} aria-hidden="true" /></Button>
        </Container>
      </section>

      <section className="provider-cta-section">
        <Container className="provider-cta-content">
          <div>
            <p className="eyebrow">For service providers</p>
            <h2>Bring your automotive services to more drivers.</h2>
            <p>Join the Drive Assist network and help make vehicle care easier to find.</p>
          </div>
          <Button to="/register" variant="light">Join as a provider <ArrowRight size={16} aria-hidden="true" /></Button>
        </Container>
      </section>
    </>
  )
}