import { services as sampleServices } from '../../../data/services'
import { matchesSearchText } from '../../../utils/searchText'

export function filterServices(services, { search = '', category = '', location = '', sort = 'popular' }) {
  return services
    .filter((service) => {
      const searchable = `${service.name} ${service.description} ${service.category}`
      return (!search.trim() || matchesSearchText(searchable, search))
        && (!category || service.category === category)
        && (!location || service.locations.includes(location))
    })
    .sort((first, second) => sort === 'price'
      ? first.startingPrice - second.startingPrice
      : second.popularity - first.popularity)
}

export function filterProviders(providers, { search = '', category = '', location = '' }, services = sampleServices) {
  return providers.filter((provider) => {
    const serviceNames = provider.serviceIds.map((serviceId) => services.find((service) => service.id === serviceId)?.name || '').join(' ')
    const searchable = `${provider.name} ${provider.description} ${provider.category} ${serviceNames}`
    return (!search.trim() || matchesSearchText(searchable, search))
      && (!category || provider.category === category)
      && (!location || provider.location === location)
  })
}
