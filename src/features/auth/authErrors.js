import { ApiError } from '../../api/client'

const fieldNames = {
  email: 'email',
  phone: 'phone',
  password: 'password',
  password_confirmation: 'confirmPassword',
  business_name: 'businessName',
  service_category: 'serviceCategory',
  address: 'businessAddress',
  accountType: 'accountType',
}

export function mapAuthValidationErrors(errors, { isProvider = false } = {}) {
  return Object.fromEntries(
    Object.entries(errors || {}).map(([field, messages]) => {
      const target = field === 'name'
        ? (isProvider ? 'ownerName' : 'fullName')
        : fieldNames[field] || field
      const message = Array.isArray(messages) ? messages[0] : String(messages)
      return [target, message]
    }),
  )
}

export function getAuthErrorMessage(error, fallback) {
  if (error instanceof ApiError) return error.message
  if (error instanceof TypeError) {
    return 'Could not connect to the Drive Assist server. Check that the backend is running and try again.'
  }
  return error?.message || fallback
}
