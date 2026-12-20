import { clearAuthToken, getAuthToken } from './tokenStorage'

export const DEFAULT_API_BASE_URL = 'http://127.0.0.1:8000/api'
export const SESSION_EXPIRED_EVENT = 'drive-assist:session-expired'

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, errors = {} } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    token: explicitToken,
  } = options
  const token = Object.prototype.hasOwnProperty.call(options, 'token')
    ? explicitToken
    : getAuthToken()
  const headers = { Accept: 'application/json' }

  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE_URL}/${path.replace(/^\/+/, '')}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const responseText = await response.text()
  let payload = null

  if (responseText) {
    try {
      payload = JSON.parse(responseText)
    } catch {
      throw new ApiError('The server returned an invalid response.', { status: response.status })
    }
  }

  if (response.status === 401 && token) {
    clearAuthToken()
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
  }

  if (!response.ok) {
    throw new ApiError(payload?.message || 'The request could not be completed.', {
      status: response.status,
      errors: payload?.errors || {},
    })
  }

  return payload
}
