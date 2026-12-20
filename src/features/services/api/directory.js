import { apiRequest } from '../../../api/client'

function queryString(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value)
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

function collection(payload) {
  return Array.isArray(payload?.data) ? payload.data : []
}

export function normalizeService(service) {
  return {
    ...service,
    category: service.category || 'Automotive Services',
    image: service.image_url || '',
    startingPrice: Number(service.starting_price ?? service.price ?? 0),
    providerIds: service.provider_ids || [],
    locations: service.locations || [],
    features: service.features || [],
    popularity: service.sort_order,
    status: 'Available',
  }
}

export function normalizeProvider(provider) {
  const serviceCategories = provider.service_categories || []
  const services = provider.services || []
  const servicePrices = services.map((service) => Number(service.price)).filter(Number.isFinite)

  return {
    ...provider,
    category: provider.category || 'Automotive Services',
    serviceIds: provider.service_ids || services.map((service) => service.id),
    serviceCategories: serviceCategories.length
      ? serviceCategories
      : services.filter((service) => service.category_id).map((service) => ({
        id: service.category_id,
        name: service.category || 'Automotive Services',
      })),
    serviceCategoryIds: serviceCategories.length
      ? serviceCategories.map((category) => category.id)
      : services.map((service) => service.category_id).filter(Boolean),
    rating: provider.average_rating == null ? null : Number(provider.average_rating),
    reviewCount: Number(provider.reviews_count || 0),
    startingPrice: provider.starting_price == null
      ? (servicePrices.length ? Math.min(...servicePrices) : null)
      : Number(provider.starting_price),
    approvalStatus: provider.approval_status === 'approved' ? 'Approved' : provider.approval_status,
    active: provider.available,
    image: provider.image || '',
    contactEmail: provider.contact_email || '',
    contactPhone: provider.contact_phone || '',
    timeSlots: [],
    appointmentOptions: [],
    reviews: [],
  }
}

export async function listServices(params) {
  const payload = await apiRequest(`/services${queryString(params)}`)
  return collection(payload).map(normalizeService)
}

export async function getService(serviceId) {
  const payload = await apiRequest(`/services/${encodeURIComponent(serviceId)}`)
  return normalizeService(payload?.data)
}

export async function listServiceCategories() {
  const payload = await apiRequest('/service-categories')
  return collection(payload)
}

export async function listProviders(params) {
  const payload = await apiRequest(`/providers${queryString(params)}`)
  return collection(payload).map(normalizeProvider)
}

export async function getProvider(providerId) {
  const payload = await apiRequest(`/providers/${encodeURIComponent(providerId)}`)
  return normalizeProvider(payload?.data)
}

export async function listProviderServices(providerId) {
  const payload = await apiRequest(`/providers/${encodeURIComponent(providerId)}/services`)
  return collection(payload).map(normalizeService)
}

export async function getProviderAvailability(providerId, serviceId, date) {
  const payload = await apiRequest(
    `/providers/${encodeURIComponent(providerId)}/availability${queryString({ service_id: serviceId, date })}`,
  )
  return {
    slots: collection(payload),
    timezone: payload?.meta?.timezone || 'Asia/Karachi',
  }
}
