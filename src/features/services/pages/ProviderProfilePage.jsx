import { Link, useParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import { useAdminData } from '../../admin/context/AdminDataContext'
import EmptyState from '../../parts/components/EmptyState'
import ProviderDetails from '../components/ProviderDetails'

export default function ProviderProfilePage() {
  const { providerId } = useParams()
  const { providers, services, reviews } = useAdminData()
  const provider = providers.find((item) => item.id === providerId)

  if (!provider) {
    return (
      <Container className="service-page">
        <EmptyState
          title="Provider not found"
          description="This provider is not in the fictional demonstration directory."
          action={<Link className="button button-primary" to="/providers">Browse sample providers</Link>}
        />
      </Container>
    )
  }

  const visibleReviews = reviews
    .filter((review) => review.providerId === provider.id && review.visible)
    .map((review) => ({ author: review.customer, rating: review.rating, text: review.comment }))

  return (
    <Container className="service-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/providers">Providers</Link><span aria-hidden="true">/</span><span>{provider.name}</span>
      </nav>
      <ProviderDetails provider={{ ...provider, reviews: visibleReviews }} services={services} />
    </Container>
  )
}
