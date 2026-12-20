import { isValidPhone } from '../../../utils/authValidation'

export function getLocalDateString(date = new Date(), timeZone) {
  if (timeZone) {
    const parts = new Intl.DateTimeFormat('en', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date)
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
    return `${values.year}-${values.month}-${values.day}`
  }

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function validateBookingForm(values, { services, providers, timeSlots, today = getLocalDateString() }) {
  const errors = {}
  const service = services.find((item) => item.id === values.serviceId)
  const provider = providers.find((item) => item.id === values.providerId)

  if (!service) errors.serviceId = 'Select a service.'
  if (!provider || !service?.providerIds.includes(provider.id) || !provider.available) {
    errors.providerId = 'Select an available provider for this service.'
  }
  if (!values.customerName.trim()) errors.customerName = 'Customer name is required.'
  if (!values.phone.trim()) errors.phone = 'Phone number is required.'
  else if (!isValidPhone(values.phone)) errors.phone = 'Enter a valid phone number.'
  if (!values.vehicleMake.trim()) errors.vehicleMake = 'Vehicle make is required.'
  if (!values.vehicleModel.trim()) errors.vehicleModel = 'Vehicle model is required.'
  if (!values.registration.trim()) errors.registration = 'Vehicle registration is required.'
  if (!values.address.trim()) errors.address = 'Service location is required.'
  if (!values.date) errors.date = 'Choose a preferred date.'
  else if (values.date < today) errors.date = 'Choose today or a future date.'
  if (!values.timeSlot) errors.timeSlot = 'Choose an available time slot.'
  else if (!timeSlots.includes(values.timeSlot)) errors.timeSlot = 'Choose a valid available time slot.'

  return errors
}
