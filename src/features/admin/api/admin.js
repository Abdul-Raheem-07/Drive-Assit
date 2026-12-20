import { apiRequest } from '../../../api/client'
import { listServiceCategories } from '../../services/api/directory'

async function allPages(path) {
  const entries = []
  let page = 1
  let lastPage = 1

  do {
    const separator = path.includes('?') ? '&' : '?'
    const payload = await apiRequest(`${path}${separator}per_page=50&page=${page}`)
    entries.push(...(Array.isArray(payload?.data) ? payload.data : []))
    lastPage = payload?.meta?.pagination?.last_page || payload?.meta?.last_page || 1
    page += 1
  } while (page <= lastPage)

  return entries
}

export async function getAdminSnapshot() {
  const [dashboard, users, providers, products, categories, services, cars, serviceCategories, orders, bookings, reviews, settings] = await Promise.all([
    apiRequest('/admin/dashboard'),
    allPages('/admin/users'),
    allPages('/admin/providers'),
    allPages('/admin/products'),
    allPages('/admin/categories'),
    allPages('/admin/services'),
    allPages('/admin/cars'),
    listServiceCategories(),
    allPages('/admin/orders'),
    allPages('/admin/bookings'),
    allPages('/admin/reviews'),
    apiRequest('/admin/settings'),
  ])
  return {
    dashboard: dashboard?.data || {},
    users,
    providers,
    products,
    categories,
    services,
    cars,
    serviceCategories,
    orders,
    bookings,
    reviews,
    settings: settings?.data || {},
  }
}

export async function saveAdminSettings(settings) {
  const payload = await apiRequest('/admin/settings', { method: 'PUT', body: settings })
  return payload?.data || settings
}
