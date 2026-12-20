export function makeDemoId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function formatAdminPrice(value) {
  return `Rs. ${Number(value || 0).toLocaleString('en-PK')}`
}

export function formatAdminDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

export const statusOptions = (...values) => values.map((value) => ({ value, label: value }))
