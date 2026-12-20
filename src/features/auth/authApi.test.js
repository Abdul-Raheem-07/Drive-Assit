// Runtime validation coverage for authentication API requests and token handling.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiRequest, API_BASE_URL, SESSION_EXPIRED_EVENT } from '../../api/client'
import { getAuthToken, storeAuthToken } from '../../api/tokenStorage'
import { getCurrentUser, login, register, updateProfile } from './authApi'
import { mapAuthValidationErrors } from './authErrors'

class MemoryStorage {
  values = new Map()

  getItem(key) {
    return this.values.get(key) || null
  }

  setItem(key, value) {
    this.values.set(key, String(value))
  }

  removeItem(key) {
    this.values.delete(key)
  }
}

let browser

beforeEach(() => {
  browser = new EventTarget()
  browser.localStorage = new MemoryStorage()
  browser.sessionStorage = new MemoryStorage()
  vi.stubGlobal('window', browser)
  vi.stubGlobal('fetch', vi.fn())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('authentication API requests', () => {
  it('maps customer registration fields to the Laravel request contract', async () => {
    fetch.mockResolvedValue(new Response(JSON.stringify({ data: { token: 'opaque-token' } }), { status: 201 }))

    await register({
      accountType: 'customer',
      fullName: 'Jamie Driver',
      email: 'jamie@example.test',
      phone: '+92 300 1234567',
      password: 'secure-password',
      confirmPassword: 'secure-password',
    })

    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe(`${API_BASE_URL}/register`)
    expect(JSON.parse(options.body)).toEqual({
      name: 'Jamie Driver',
      email: 'jamie@example.test',
      phone: '+92 300 1234567',
      role: 'customer',
      password: 'secure-password',
      password_confirmation: 'secure-password',
    })
    expect(options.headers.Authorization).toBeUndefined()
  })

  it('maps provider fields without allowing a frontend-selected admin role', async () => {
    fetch.mockResolvedValue(new Response(JSON.stringify({ data: { token: 'opaque-token' } }), { status: 201 }))

    await register({
      accountType: 'provider',
      ownerName: 'Sam Owner',
      businessName: 'Northside Auto Care',
      serviceCategory: 'repair',
      businessAddress: '45 Example Road',
      email: 'sam@example.test',
      phone: '+92 300 1234567',
      password: 'secure-password',
      confirmPassword: 'secure-password',
    })

    const payload = JSON.parse(fetch.mock.calls[0][1].body)
    expect(payload).toMatchObject({
      name: 'Sam Owner',
      role: 'provider',
      business_name: 'Northside Auto Care',
      service_category: 'repair',
      address: '45 Example Road',
      password_confirmation: 'secure-password',
    })
    expect(payload.role).not.toBe('admin')
  })

  it('does not send a previously stored token with login credentials', async () => {
    storeAuthToken('old-token')
    fetch.mockResolvedValue(new Response(JSON.stringify({ data: { token: 'new-token' } }), { status: 200 }))

    await login({ email: 'jamie@example.test', password: 'secure-password', remember: true })

    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined()
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      email: 'jamie@example.test',
      password: 'secure-password',
    })
  })

  it('restores the current user with the stored bearer token', async () => {
    storeAuthToken('current-token')
    fetch.mockResolvedValue(new Response(JSON.stringify({
      data: { id: 7, name: 'Jamie Driver', role: 'customer' },
    }), { status: 200 }))

    await getCurrentUser()

    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe(`${API_BASE_URL}/user`)
    expect(options.headers.Authorization).toBe('Bearer current-token')
  })

  it('updates only the allowed profile fields through the profile endpoint', async () => {
    storeAuthToken('current-token')
    fetch.mockResolvedValue(new Response(JSON.stringify({
      data: { id: 7, name: 'Jamie Driver', role: 'customer' },
    }), { status: 200 }))

    await updateProfile({
      name: 'Jamie Driver',
      email: 'jamie@example.test',
      phone: '+92 300 1234567',
      role: 'admin',
    })

    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe(`${API_BASE_URL}/user/profile`)
    expect(options.method).toBe('PATCH')
    expect(options.headers.Authorization).toBe('Bearer current-token')
    expect(JSON.parse(options.body)).toEqual({
      name: 'Jamie Driver',
      email: 'jamie@example.test',
      phone: '+92 300 1234567',
    })
  })

  it('stores tokens only, selecting local or session storage from the remember option', () => {
    storeAuthToken('session-token')
    expect(getAuthToken()).toBe('session-token')
    expect(browser.sessionStorage.values.size).toBe(1)
    expect(browser.localStorage.values.size).toBe(0)

    storeAuthToken('remembered-token', true)
    expect(browser.localStorage.values.size).toBe(1)
    expect(browser.sessionStorage.values.size).toBe(0)
    expect(getAuthToken()).toBe('remembered-token')
  })

  it('clears a revoked token and emits the session-expired event on 401', async () => {
    storeAuthToken('revoked-token')
    const onExpired = vi.fn()
    browser.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    fetch.mockResolvedValue(new Response(JSON.stringify({
      message: 'Unauthenticated.',
      errors: {},
    }), { status: 401 }))

    await expect(apiRequest('/user')).rejects.toMatchObject({ status: 401 })

    expect(getAuthToken()).toBeNull()
    expect(onExpired).toHaveBeenCalledOnce()
  })

  it('maps backend validation field names to registration controls', () => {
    expect(mapAuthValidationErrors({
      name: ['Name is required.'],
      business_name: ['Business name is required.'],
      password: ['Password confirmation does not match.'],
    }, { isProvider: true })).toEqual({
      ownerName: 'Name is required.',
      businessName: 'Business name is required.',
      password: 'Password confirmation does not match.',
    })
  })
})
