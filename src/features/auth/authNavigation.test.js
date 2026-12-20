// Runtime validation coverage for post-authentication role redirects.
import { describe, expect, it } from 'vitest'
import { getRoleHomePath, getRoleRedirectPath } from './authNavigation'

describe('post-authentication navigation', () => {
  it('sends each role to its appropriate home screen', () => {
    expect(getRoleHomePath({ role: 'customer' })).toBe('/')
    expect(getRoleHomePath({ role: 'provider' })).toBe('/provider/dashboard')
    expect(getRoleHomePath({ role: 'admin' })).toBe('/admin')
  })

  it('preserves a requested route except when a non-admin requests admin UI', () => {
    expect(getRoleRedirectPath({ role: 'customer' }, '/profile')).toBe('/profile')
    expect(getRoleRedirectPath({ role: 'customer' }, '/admin/users')).toBe('/')
    expect(getRoleRedirectPath({ role: 'provider' }, '/admin')).toBe('/provider/dashboard')
    expect(getRoleRedirectPath({ role: 'admin' }, '/admin/users')).toBe('/admin/users')
  })
})
