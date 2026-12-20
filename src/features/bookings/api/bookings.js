import { apiRequest } from '../../../api/client'

export function normalizeBooking(booking) {
  return {
    ...booking,
    id: booking.reference,
    timeSlot: booking.time,
    serviceId: booking.service_id,
    providerId: booking.provider_id,
    serviceSnapshot: {
      id: booking.service?.id,
      name: booking.service?.name,
      image: booking.service?.image_url || '',
      duration: booking.service?.duration_minutes
        ? `${booking.service.duration_minutes} minutes`
        : 'Duration unavailable',
    },
    providerSnapshot: {
      id: booking.provider?.id,
      name: booking.provider?.name,
      location: booking.provider?.location || '',
    },
    customerName: booking.customer?.name || '',
    phone: booking.customer?.phone || '',
    vehicleMake: booking.vehicle_make,
    vehicleModel: booking.vehicle_model,
    registration: booking.vehicle_registration || '',
    notes: booking.instructions || '',
    address: booking.address || '',
    createdAt: booking.created_at,
    isDemo: Boolean(booking.service?.is_demo),
  }
}

export async function listCustomerBookings() {
  const payload = await apiRequest('/bookings?per_page=50')
  return (payload?.data || []).map(normalizeBooking)
}

export async function getCustomerBooking(reference) {
  const payload = await apiRequest(`/bookings/${encodeURIComponent(reference)}`)
  return normalizeBooking(payload?.data)
}

export async function createCustomerBooking(details) {
  const payload = await apiRequest('/bookings', { method: 'POST', body: details })
  return normalizeBooking(payload?.data)
}

export async function cancelCustomerBooking(reference, reason) {
  const payload = await apiRequest(`/bookings/${encodeURIComponent(reference)}/cancel`, {
    method: 'PATCH',
    body: reason ? { reason } : {},
  })
  return normalizeBooking(payload?.data)
}

export async function listProviderBookings() {
  const payload = await apiRequest('/provider/bookings?per_page=50')
  return (payload?.data || []).map(normalizeBooking)
}

export async function decideProviderBooking(reference, decision) {
  const payload = await apiRequest(`/provider/bookings/${encodeURIComponent(reference)}/decision`, {
    method: 'PATCH',
    body: { decision },
  })
  return normalizeBooking(payload?.data)
}

export async function updateProviderBookingStatus(reference, status) {
  const payload = await apiRequest(`/provider/bookings/${encodeURIComponent(reference)}/status`, {
    method: 'PATCH',
    body: { status },
  })
  return normalizeBooking(payload?.data)
}
