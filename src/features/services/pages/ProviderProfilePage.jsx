import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import EmptyState from '../../parts/components/EmptyState'
import { getProvider, listProviderServices } from '../api/directory'
import ProviderDetails from '../components/ProviderDetails'

export default function ProviderProfilePage() {
  const { providerId } = useParams()
  const [provider, setProvider] = useState(null)
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setProvider(null)
    Promise.all([getProvider(providerId), listProviderServices(providerId)])
      .then(([providerRecord, serviceRecords]) => {
        if (!active) return
        setProvider(providerRecord)
        setServices(serviceRecords)
      })
      .catch((requestError) => {
        if (active && requestError.status !== 404) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [providerId])

  if (loading) return <PageLoader />
  if (error) {
    return <Container className="service-page"><FormFeedback type="error">{error}</FormFeedback></Container>
  }

  if (!provider) {
    return (
      <Container className="service-page">
        <EmptyState
          title="Provider not found"
          description="This provider is not currently listed as approved and active."
          action={<Link className="button button-primary" to="/providers">Browse providers</Link>}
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
