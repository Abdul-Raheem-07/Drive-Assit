import { useState } from 'react'
import Button from '../../../components/common/Button'
import FormField from '../../../components/auth/FormField'
import { useAdminData } from '../../admin/context/AdminDataContext'
import { getLocalDateString, validateBookingForm } from '../utils/bookingValidation'
import DateTimeSelector from '../../services/components/DateTimeSelector'

function getServiceProviders(serviceId, services, providers) {
  const service = services.find((item) => item.id === serviceId)
  return providers.filter((provider) => service?.providerIds.includes(provider.id)
    && provider.available
    && provider.active !== false
    && provider.approvalStatus === 'Approved')
}

function createInitialValues(serviceId, services, providers) {
  const provider = getServiceProviders(serviceId, services, providers)[0]
  return {
    serviceId,
    providerId: provider?.id || '',
    customerName: '',
    phone: '',
    vehicleMake: '',
    vehicleModel: '',
    registration: '',
    address: '',
    date: '',
    timeSlot: '',
    notes: '',
  }
}

export default function BookingForm({ initialServiceId, onReview }) {
  const { providers, services } = useAdminData()
  const availableServices = services.filter((service) => service.status !== 'Unavailable')
  const [values, setValues] = useState(() => createInitialValues(initialServiceId, availableServices, providers))
  const [errors, setErrors] = useState({})
  const selectedService = availableServices.find((service) => service.id === values.serviceId)
  const availableProviders = getServiceProviders(values.serviceId, availableServices, providers)
  const selectedProvider = availableProviders.find((provider) => provider.id === values.providerId)
  const timeSlots = selectedProvider?.timeSlots || []

  function handleChange(event) {
    const { name, value } = event.target
    if (name === 'serviceId') {
      const nextProvider = getServiceProviders(value, availableServices, providers)[0]
      setValues((current) => ({ ...current, serviceId: value, providerId: nextProvider?.id || '', timeSlot: '' }))
      setErrors({})
      return
    }

    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === 'providerId' ? { timeSlot: '' } : {}),
    }))
    setErrors((current) => {
      const next = { ...current }
      delete next[name]
      if (name === 'providerId') delete next.timeSlot
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateBookingForm(values, { services: availableServices, providers, timeSlots })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) onReview(values)
  }

  return (
    <form className="booking-form" onSubmit={handleSubmit} noValidate>
      <section className="booking-form-section">
        <h2>Service and provider</h2>
        <div className="auth-fields-grid">
          <FormField
            as="select"
            name="serviceId"
            label="Select service"
            value={values.serviceId}
            onChange={handleChange}
            error={errors.serviceId}
            options={availableServices.map((service) => ({ value: service.id, label: service.name }))}
          />
          <FormField
            as="select"
            name="providerId"
            label="Select provider"
            value={values.providerId}
            onChange={handleChange}
            error={errors.providerId}
            options={availableProviders.map((provider) => ({ value: provider.id, label: `${provider.name} · ${provider.location}` }))}
            disabled={availableProviders.length === 0}
          />
        </div>
        {selectedService && (
          <p className="booking-price-note">
            Estimated sample price: <strong>Rs {selectedService.startingPrice.toLocaleString('en-PK')}</strong>
            <span> · Provider availability and prices are not live.</span>
          </p>
        )}
      </section>

      <section className="booking-form-section">
        <h2>Your contact details</h2>
        <div className="auth-fields-grid">
          <FormField name="customerName" label="Customer name" autoComplete="name" value={values.customerName} onChange={handleChange} error={errors.customerName} />
          <FormField name="phone" label="Phone number" type="tel" autoComplete="tel" inputMode="tel" value={values.phone} onChange={handleChange} error={errors.phone} />
        </div>
      </section>

      <section className="booking-form-section">
        <h2>Vehicle information</h2>
        <div className="auth-fields-grid">
          <FormField name="vehicleMake" label="Vehicle make" placeholder="e.g. Toyota" value={values.vehicleMake} onChange={handleChange} error={errors.vehicleMake} />
          <FormField name="vehicleModel" label="Vehicle model" placeholder="e.g. Corolla" value={values.vehicleModel} onChange={handleChange} error={errors.vehicleModel} />
          <FormField className="form-field-full" name="registration" label="Vehicle registration number" value={values.registration} onChange={handleChange} error={errors.registration} />
        </div>
      </section>

      <section className="booking-form-section">
        <h2>Appointment details</h2>
        <div className="auth-fields-grid">
          <FormField className="form-field-full" name="address" label="Service location / address" autoComplete="street-address" value={values.address} onChange={handleChange} error={errors.address} />
          <DateTimeSelector
            date={values.date}
            timeSlot={values.timeSlot}
            minDate={getLocalDateString()}
            timeSlots={timeSlots}
            errors={errors}
            onChange={handleChange}
          />
          <FormField
            as="textarea"
            className="form-field-full"
            name="notes"
            label="Additional notes"
            required={false}
            rows={3}
            value={values.notes}
            onChange={handleChange}
            hint="Optional. Do not include payment details."
          />
        </div>
      </section>

      <p className="booking-demo-warning">Demo booking only. No provider is contacted and no appointment is confirmed.</p>
      <Button className="booking-submit-button" type="submit">Review booking details</Button>
    </form>
  )
}
