import { apiRequest } from '../../../api/client'

const MAX_COMPARISON_CARS = 4

function queryString(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value))
  })
  const encoded = query.toString()
  return encoded ? `?${encoded}` : ''
}

export function listCars(params = {}) {
  return apiRequest(`/cars${queryString(params)}`)
}

export async function getCar(id) {
  const payload = await apiRequest(`/cars/${encodeURIComponent(id)}`)
  return payload?.data || null
}

export async function compareCars(ids) {
  if (!Array.isArray(ids) || ids.length < 2 || ids.length > MAX_COMPARISON_CARS) {
    throw new TypeError(`Choose between 2 and ${MAX_COMPARISON_CARS} cars to compare.`)
  }
  if (new Set(ids).size !== ids.length || ids.some((id) => !Number.isSafeInteger(Number(id)) || Number(id) < 1)) {
    throw new TypeError('Selected car IDs must be unique valid database IDs.')
  }

  const query = new URLSearchParams()
  ids.forEach((id) => query.append('ids[]', String(id)))
  const payload = await apiRequest(`/cars/compare?${query.toString()}`)
  return Array.isArray(payload?.data) ? payload.data : []
}
