export function getRoleHomePath(user) {
  if (user.role === 'admin') return '/admin'
  if (user.role === 'provider') return '/provider/dashboard'
  return '/'
}

export function getRoleRedirectPath(user, requestedPath) {
  if (!requestedPath || requestedPath === '/login' || requestedPath === '/register') {
    return getRoleHomePath(user)
  }

  if (requestedPath.startsWith('/admin') && user.role !== 'admin') {
    return getRoleHomePath(user)
  }

  return requestedPath
}
