import { isValidEmail, isValidPhone } from '../../../utils/authValidation'

export function validateCheckoutDetails(details) {
  const errors = {}
  if (!details.fullName.trim()) errors.fullName = 'Full name is required.'
  if (!details.email.trim()) errors.email = 'Email is required.'
  else if (!isValidEmail(details.email)) errors.email = 'Enter a valid email address.'
  if (!details.phone.trim()) errors.phone = 'Phone number is required.'
  else if (!isValidPhone(details.phone)) errors.phone = 'Enter a valid phone number.'
  if (!details.address.trim()) errors.address = 'Delivery address is required.'
  if (!details.city.trim()) errors.city = 'City is required.'
  return errors
}
