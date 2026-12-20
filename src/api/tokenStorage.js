const TOKEN_KEY = 'drive-assist-auth-token-v1'

export function getAuthToken() {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_KEY) || window.sessionStorage.getItem(TOKEN_KEY)
}

export function storeAuthToken(token, remember = false) {
  if (typeof window === 'undefined') {
    throw new Error('Authentication tokens can only be stored in a browser.')
  }

  if (typeof token !== 'string' || !token.trim()) {
    throw new Error('The server did not return a valid authentication token.')
  }

  clearAuthToken()
  const storage = remember ? window.localStorage : window.sessionStorage
  storage.setItem(TOKEN_KEY, token)
}

export function clearAuthToken() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TOKEN_KEY)
  window.sessionStorage.removeItem(TOKEN_KEY)
}
