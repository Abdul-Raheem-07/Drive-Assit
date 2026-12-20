import { apiRequest } from '../../../api/client'

function collection(payload) {
  return Array.isArray(payload?.data) ? payload.data : []
}

export async function createOrder(details, idempotencyKey) {
  return apiRequest('/orders', {
    method: 'POST',
    body: { ...details, payment_method: 'cod', idempotency_key: idempotencyKey },
  })
}

export async function listOrders() {
  return collection(await apiRequest('/orders?per_page=50'))
}

export async function getOrder(reference) {
  const payload = await apiRequest(`/orders/${encodeURIComponent(reference)}`)
  return payload?.data || null
}

export async function cancelOrder(reference) {
  return apiRequest(`/orders/${encodeURIComponent(reference)}/cancel`, { method: 'PATCH' })
}
