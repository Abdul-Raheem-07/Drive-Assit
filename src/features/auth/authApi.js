import { apiRequest } from '../../api/client'

export function login(credentials) {
  return apiRequest('/login', {
    method: 'POST',
    body: {
      email: credentials.email.trim(),
      password: credentials.password,
    },
    token: null,
  })
}

export function register(values) {
  const isProvider = values.accountType === 'provider'
  const body = {
    name: isProvider ? values.ownerName.trim() : values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    role: isProvider ? 'provider' : 'customer',
    password: values.password,
    password_confirmation: values.confirmPassword,
  }

  if (isProvider) {
    body.business_name = values.businessName.trim()
    body.service_category = values.serviceCategory
    body.address = values.businessAddress.trim()
  }

  return apiRequest('/register', { method: 'POST', body, token: null })
}

export function getCurrentUser() {
  return apiRequest('/user')
}

export function updateProfile(profile) {
  return apiRequest('/user/profile', {
    method: 'PATCH',
    body: {
      name: profile.name.trim(),
      email: profile.email.trim(),
      phone: profile.phone.trim(),
    },
  })
}

export function logout() {
  return apiRequest('/logout', { method: 'POST', body: {} })
}
