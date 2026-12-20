import { apiRequest } from '../../../api/client'

function queryString(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null && value !== false) search.set(key, String(value))
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

function collection(payload) {
  return Array.isArray(payload?.data) ? payload.data : []
}

export async function listProducts(filters = {}) {
  return collection(await searchProducts(filters))
}

export async function searchProducts(filters = {}) {
  return apiRequest(`/products${queryString(filters)}`)
}

export async function getProduct(productId) {
  const payload = await apiRequest(`/products/${encodeURIComponent(productId)}`)
  return payload?.data || null
}

export async function listProductCategories() {
  return collection(await apiRequest('/product-categories'))
}
