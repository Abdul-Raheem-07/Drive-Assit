import { ArrowRight, Clock3, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import EmptyState from '../../parts/components/EmptyState'
import { getService, listProviders, listServices } from '../api/directory'
import ProviderList from '../components/ProviderList'
import ServiceGrid from '../components/ServiceGrid'
import { formatPrice } from '../../parts/components/formatPrice'

export default function ServiceDetailsPage() {
  const { serviceId } = useParams()
  const [service, setService] = useState(null)
  const [providers, setProviders] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    setService(null)
    Promise.all([
      getService(serviceId),
      listProviders({ service_id: serviceId, per_page: 50 }),
      listServices({ per_page: 50 }),
    ])
      .then(([serviceRecord, providerRecords, serviceRecords]) => {
        if (!active) return
        setService(serviceRecord)
        setProviders(providerRecords)
        setServices(serviceRecords)
      })
      .catch((error) => {
        if (active) setLoadError(error.status === 404 ? '' : error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [serviceId])

  if (loading) return <PageLoader />
  if (loadError) {
    return <Container className="service-page"><FormFeedback type="error">{loadError}</FormFeedback></Container>
  }

  if (!service) {
    return (
      <Container className="service-page">
        <EmptyState
          title="Service not found"
          description="This service is not currently listed in the backend catalogue."
          action={<Link className="button button-primary" to="/services">Browse services</Link>}
        />
      </Container>
    )
  }

  const serviceProviders = providers.filter((provider) => service.providerIds.includes(provider.id))
  const relatedServices = services.filter((item) => item.id !== service.id).slice(0, 3)

  return (
    <Container className="service-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/services">Services</Link><span aria-hidden="true">/</span><span>{service.name}</span>
      </nav>
      <div className="service-detail-layout">
        <div className="service-detail-main">
          <div className="service-detail-image">
            {service.image
              ? <img src={service.image} alt={`${service.name} sample service`} />
              : <span className="sample-image-placeholder">No sample image available</span>}
            <span className="service-sample-label">{service.is_demo ? 'Demo catalogue' : 'Service'}</span>
          </div>
          <div className="service-detail-description">
            <p className="eyebrow">{service.category}</p>
            <h1>{service.name}</h1>
            <p>{service.description}</p>
            <div className="service-detail-meta">
              <span><Clock3 size={16} aria-hidden="true" /> Estimated duration: {service.duration}</span>
              <span><MapPin size={16} aria-hidden="true" /> {service.locations.length ? service.locations.join(', ') : 'Area confirmed by provider'}</span>
            </div>
          </div>
          <section className="service-features">
            <h2>What this sample service includes</h2>
            <ul>{service.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
          </section>
        </div>

        <aside className="service-booking-panel">
          <p>Starting price</p>
          <strong>{formatPrice(service.startingPrice)}</strong>
          <span className="service-demo-label">{service.is_demo ? 'Seeded demo catalogue pricing; final provider price is shown at booking.' : 'Final provider pricing is shown before booking.'}</span>
          {serviceProviders.length ? (
            <Link className="button button-primary service-book-now" to={`/book-service/${service.id}`}>Book now <ArrowRight size={16} aria-hidden="true" /></Link>
          ) : (
            <button className="button button-primary service-book-now" type="button" disabled>
              No approved providers available
            </button>
          )}
          <Link className="service-provider-browse" to="/providers">Browse all providers</Link>
          <div className="service-booking-location">
            <MapPin size={17} aria-hidden="true" /><span><strong>Service areas</strong>{service.locations.join(', ') || 'Confirm with provider'}</span>
          </div>
        </aside>
      </div>

      <section className="service-provider-section">
        <div className="service-section-heading">
          <div><p className="eyebrow">Provider directory</p><h2>Providers for {service.name}</h2></div>
          <Link className="text-link" to="/providers">View all providers</Link>
        </div>
        {serviceProviders.length ? (
          <ProviderList providers={serviceProviders} />
        ) : (
          <p className="service-no-providers">No approved providers currently offer this service.</p>
        )}
      </section>

      <section className="related-services">
        <div className="service-section-heading">
          <div><p className="eyebrow">More to explore</p><h2>Related services</h2></div>
          <Link className="text-link" to="/services">All services</Link>
        </div>
        <ServiceGrid services={relatedServices} />
      </section>
    </Container>
  )
}
