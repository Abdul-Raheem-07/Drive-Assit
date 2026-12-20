import { apiRequest } from '../../../api/client'
import { normalizeService } from '../../services/api/directory'

export async function getProviderDashboard() {
  const payload = await apiRequest('/provider/dashboard')
  return payload?.data
}

export async function getProviderServices() {
  const payload = await apiRequest('/provider/services')
  return {
    assigned: (payload?.data?.assigned || []).map((service) => ({
      ...normalizeService(service),
      price: Number(service.price),
      durationMinutes: Number(service.duration_minutes),
    })),
    catalog: (payload?.data?.catalog || []).map(normalizeService),
  }
}

export async function saveProviderServices(services) {
  const payload = await apiRequest('/provider/services', {
    method: 'PUT',
    body: { services },
  })
  return (payload?.data?.assigned || []).map((service) => ({
    ...normalizeService(service),
    price: Number(service.price),
    durationMinutes: Number(service.duration_minutes),
  }))
}

export async function updateProviderProfile(profile) {
  const payload = await apiRequest('/provider/profile', {
    method: 'PATCH',
    body: profile,
  })
  return payload?.data
}

export async function getProviderAvailability() {
  const payload = await apiRequest('/provider/availability')
  return payload?.data
}

export async function saveProviderAvailability(weeklySlots) {
  const payload = await apiRequest('/provider/availability/weekly', {
    method: 'PUT',
    body: { weekly_slots: weeklySlots },
  })
  return payload?.data
}

export async function addProviderAvailabilityBlock(block) {
  const payload = await apiRequest('/provider/availability/blocks', {
    method: 'POST',
    body: block,
  })
  return payload?.data
}

export async function removeProviderAvailabilityBlock(blockId) {
  return apiRequest(`/provider/availability/blocks/${encodeURIComponent(blockId)}`, {
    method: 'DELETE',
  })
}
