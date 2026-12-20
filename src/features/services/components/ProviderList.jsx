import ProviderCard from './ProviderCard'

export default function ProviderList({ providers }) {
  return (
    <div className="provider-market-grid">
      {providers.map((provider) => <ProviderCard key={provider.id} provider={provider} />)}
    </div>
  )
}
