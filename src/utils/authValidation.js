export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export function isValidPhone(value) {
  const digits = value.replace(/\D/g, '')
  return /^\+?[\d\s().-]+$/.test(value.trim()) && digits.length >= 7 && digits.length <= 15
}

export function isValidAuthPhone(value) {
  return /^(?=.*\d)\+?[0-9\s().-]{7,24}$/.test(value.trim())
}

export function validateContactFields(values, { nameField = 'fullName', nameLabel = 'Full name' } = {}) {
  const errors = {}
  const name = values[nameField]?.trim() || ''
  const email = values.email?.trim() || ''
  const phone = values.phone?.trim() || ''

  if (!name) errors[nameField] = `${nameLabel} is required.`
  if (!email) errors.email = 'Email is required.'
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'
  if (!phone) errors.phone = 'Phone number is required.'
  else if (!isValidAuthPhone(phone)) errors.phone = 'Enter a valid phone number.'

  return errors
}

export function validateNewPassword(password, confirmPassword) {
  const errors = {}
  if (!password) errors.password = 'Password is required.'
  else if (password.length < 8) errors.password = 'Password must be at least 8 characters.'
  if (!confirmPassword) errors.confirmPassword = 'Please confirm your password.'
  else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  return errors
}
