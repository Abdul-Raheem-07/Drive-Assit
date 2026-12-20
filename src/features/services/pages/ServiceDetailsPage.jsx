import { ArrowRight, Clock3, MapPin } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import { useAdminData } from '../../admin/context/AdminDataContext'
import EmptyState from '../../parts/components/EmptyState'
import ProviderList from '../components/ProviderList'
import ServiceGrid from '../components/ServiceGrid'
import { formatPrice } from '../../parts/components/formatPrice'

export default function ServiceDetailsPage() {
  const { serviceId } = useParams()
  const { services, providers } = useAdminData()
  const service = services.find((item) => item.id === serviceId)

  if (!service) {
    return (
      <Container className="service-page">
        <EmptyState
          title="Service not found"
          description="This service is not included in the demonstration directory."
          action={<Link className="button button-primary" to="/services">Browse sample services</Link>}
        />
      </Container>
    )
  }

  const serviceProviders = providers.filter((provider) => service.providerIds.includes(provider.id)
    && provider.active !== false && provider.approvalStatus === 'Approved')
  const relatedServices = services.filter((item) => item.id !== service.id && item.status !== 'Unavailable').slice(0, 3)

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
            <span className="service-sample-label">Sample service</span>
          </div>
          <div className="service-detail-description">
            <p className="eyebrow">{service.category}</p>
            <h1>{service.name}</h1>
            <p>{service.description}</p>
            <div className="service-detail-meta">
              <span><Clock3 size={16} aria-hidden="true" /> Estimated duration: {service.duration}</span>
              <span><MapPin size={16} aria-hidden="true" /> {service.locations.join(', ')} · sample locations</span>
            </div>
          </div>
          <section className="service-features">
            <h2>What this sample service includes</h2>
            <ul>{service.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
          </section>
        </div>

        <aside className="service-booking-panel">
          <p>Sample starting price</p>
          <strong>{formatPrice(service.startingPrice)}</strong>
          <span className="service-demo-label">Prices and availability are illustrative.</span>
          {service.status !== 'Unavailable' && serviceProviders.some((provider) => provider.available) ? (
            <Link className="button button-primary service-book-now" to={`/book-service/${service.id}`}>Book now <ArrowRight size={16} aria-hidden="true" /></Link>
          ) : (
            <button className="button button-primary service-book-now" type="button" disabled>
              {service.status === 'Unavailable' ? 'Service unavailable in demo' : 'No sample providers available'}
            </button>
          )}
          <Link className="service-provider-browse" to="/providers">Browse all providers</Link>
          <div className="service-booking-location">
            <MapPin size={17} aria-hidden="true" /><span><strong>Sample service areas</strong>{service.locations.join(', ')}</span>
          </div>
        </aside>
      </div>

      <section className="service-provider-section">
        <div className="service-section-heading">
          <div><p className="eyebrow">Sample directory</p><h2>Providers for {service.name}</h2></div>
          <Link className="text-link" to="/providers">View all providers</Link>
        </div>
        {serviceProviders.length ? (
          <ProviderList providers={serviceProviders} />
        ) : (
          <p className="service-no-providers">No sample providers are listed for this service yet.</p>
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
