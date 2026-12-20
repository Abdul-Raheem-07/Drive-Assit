import { Link, useParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import { useAdminData } from '../../admin/context/AdminDataContext'
import EmptyState from '../../parts/components/EmptyState'
import ProviderDetails from '../components/ProviderDetails'

export default function ProviderProfilePage() {
  const { providerId } = useParams()
  const { providers, services } = useAdminData()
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

  return (
    <Container className="service-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/providers">Providers</Link><span aria-hidden="true">/</span><span>{provider.name}</span>
      </nav>
      <ProviderDetails provider={provider} services={services} />
    </Container>
  )
}
