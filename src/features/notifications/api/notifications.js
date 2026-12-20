import { apiRequest } from '../../../api/client'

function collection(payload) {
  return Array.isArray(payload?.data) ? payload.data : []
}

export async function listNotifications() {
  return collection(await apiRequest('/notifications?per_page=50'))
}

export async function getUnreadNotificationCount() {
  const payload = await apiRequest('/notifications/unread-count')
  return payload?.data?.count || 0
}

export async function markNotificationRead(id) {
  return apiRequest(`/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' })
}

export async function markAllNotificationsRead() {
  return apiRequest('/notifications/read-all', { method: 'PATCH' })
}

export async function deleteNotification(id) {
  return apiRequest(`/notifications/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
