import { apiRequest } from '../../../api/client'

function collection(payload) {
  return Array.isArray(payload?.data) ? payload.data : []
}

export async function getProductReviews(productId) {
  const payload = await apiRequest(`/products/${encodeURIComponent(productId)}/reviews`)
  return payload
}

export async function getProviderReviews(providerId) {
  return apiRequest(`/providers/${encodeURIComponent(providerId)}/reviews`)
}

export async function getServiceReviews(serviceId) {
  return apiRequest(`/services/${encodeURIComponent(serviceId)}/reviews`)
}

export async function createReview(values) {
  return apiRequest('/reviews', { method: 'POST', body: values })
}

export async function listMyReviews() {
  return collection(await apiRequest('/user/reviews'))
}
