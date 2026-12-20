import { useEffect, useState } from 'react'
import Button from '../../../components/common/Button'
import FormFeedback from '../../../components/auth/FormFeedback'
import FormField from '../../../components/auth/FormField'
import { useAuth } from '../../../context/AuthContext'
import { getProviderAvailability } from '../../services/api/directory'
import { getLocalDateString } from '../utils/bookingValidation'
import DateTimeSelector from '../../services/components/DateTimeSelector'

function getServiceProviders(service, providers) {
  if (!service) return []
  return providers.filter((provider) => provider.available && service.providerIds.includes(provider.id))
}

function createInitialValues(serviceId, services, providers) {
  const service = services.find((item) => item.id === serviceId)
  const provider = getServiceProviders(service, providers)[0]
  return {
    serviceId,
    providerId: provider?.id || '',
    vehicleMake: '',
    vehicleModel: '',
    registration: '',
    address: '',
    date: '',
    timeSlot: '',
    notes: '',
  }
}

export default function BookingForm({
  initialServiceId,
  services,
  providers,
  onReview,
  fieldErrors = {},
  submitting = false,
}) {
  const { user } = useAuth()
  const [values, setValues] = useState(() => createInitialValues(initialServiceId, services, providers))
  const [errors, setErrors] = useState({})
  const [availableSlots, setAvailableSlots] = useState([])
  const [providerTimezone, setProviderTimezone] = useState('Asia/Karachi')
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [slotsError, setSlotsError] = useState('')
  const selectedService = services.find((service) => service.id === values.serviceId)
  const availableProviders = getServiceProviders(selectedService, providers)
  const selectedProvider = availableProviders.find((provider) => provider.id === values.providerId)
  const timeSlots = availableSlots.map((slot) => slot.time)

  useEffect(() => {
    setValues((current) => createInitialValues(initialServiceId, services, providers))
  }, [initialServiceId, services, providers])

  useEffect(() => {
    setAvailableSlots([])
    setSlotsError('')
    if (!selectedProvider || !selectedService || !values.date) return undefined

    let active = true
    setLoadingSlots(true)
    getProviderAvailability(selectedProvider.id, selectedService.id, values.date)
      .then(({ slots, timezone }) => {
        if (!active) return
        setAvailableSlots(slots)
        setProviderTimezone(timezone)
      })
      .catch((error) => {
        if (active) setSlotsError(error.message)
      })
      .finally(() => {
        if (active) setLoadingSlots(false)
      })
    return () => { active = false }
  }, [selectedProvider?.id, selectedService?.id, values.date])

  function handleChange(event) {
    const { name, value } = event.target
    if (name === 'serviceId') {
      const service = services.find((item) => item.id === value)
      const provider = getServiceProviders(service, providers)[0]
      setValues((current) => ({
        ...current,
        serviceId: value,
        providerId: provider?.id || '',
        date: '',
        timeSlot: '',
      }))
      setErrors({})
      return
    }

    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === 'providerId' || name === 'date' ? { timeSlot: '' } : {}),
    }))
    setErrors((current) => {
      const next = { ...current }
      delete next[name]
      if (name === 'providerId' || name === 'date') delete next.timeSlot
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!selectedService) nextErrors.serviceId = 'Select a service.'
    if (!selectedProvider) nextErrors.providerId = 'Select an approved provider for this service.'
    if (!values.vehicleMake.trim()) nextErrors.vehicleMake = 'Vehicle make is required.'
    if (!values.vehicleModel.trim()) nextErrors.vehicleModel = 'Vehicle model is required.'
    if (!values.address.trim()) nextErrors.address = 'Service address is required.'
    if (!values.date) nextErrors.date = 'Choose an appointment date.'
    if (!values.timeSlot || !timeSlots.includes(values.timeSlot)) {
      nextErrors.timeSlot = loadingSlots
        ? 'Wait for availability to finish loading.'
        : 'Choose an available appointment time.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const selectedSlot = availableSlots.find((slot) => slot.time === values.timeSlot)
    onReview({
      ...values,
      price: selectedSlot.price,
      currency: selectedSlot.currency,
      customerName: user.name,
      phone: user.phone,
    })
  }

  return (
    <form className="booking-form" onSubmit={handleSubmit} noValidate>
      {Object.keys(fieldErrors).length > 0 && (
        <FormFeedback type="error">Please review the highlighted details and correct the booking information.</FormFeedback>
      )}
      <FormFeedback type="info">
        Booking uses your signed-in customer profile. The seeded service catalogue is demo content; the request is saved by this backend and starts as pending.
      </FormFeedback>
      <section className="booking-form-section">
        <h2>Service and provider</h2>
        <div className="auth-fields-grid">
          <FormField
            as="select"
            name="serviceId"
            label="Select service"
            value={values.serviceId}
            onChange={handleChange}
            error={errors.serviceId || fieldErrors.service_id}
            options={services.map((service) => ({ value: service.id, label: service.name }))}
          />
          <FormField
            as="select"
            name="providerId"
            label="Select provider"
            value={values.providerId}
            onChange={handleChange}
            error={errors.providerId || fieldErrors.provider_id}
            options={availableProviders.map((provider) => ({ value: provider.id, label: `${provider.name} · ${provider.location || 'Area not listed'}` }))}
            disabled={availableProviders.length === 0}
          />
        </div>
        {selectedService && (
          <p className="booking-price-note">
            {selectedService.is_demo ? 'Demo catalogue service. ' : ''}
            Provider-specific price is returned with available appointment slots.
          </p>
        )}
      </section>

      <section className="booking-form-section">
        <h2>Vehicle information</h2>
        <div className="auth-fields-grid">
          <FormField name="vehicleMake" label="Vehicle make" placeholder="e.g. Toyota" value={values.vehicleMake} onChange={handleChange} error={errors.vehicleMake || fieldErrors.vehicle_make} />
          <FormField name="vehicleModel" label="Vehicle model" placeholder="e.g. Corolla" value={values.vehicleModel} onChange={handleChange} error={errors.vehicleModel || fieldErrors.vehicle_model} />
          <FormField className="form-field-full" name="registration" label="Vehicle registration number" required={false} value={values.registration} onChange={handleChange} error={fieldErrors.vehicle_registration} />
        </div>
      </section>

      <section className="booking-form-section">
        <h2>Appointment details</h2>
        <div className="auth-fields-grid">
          <FormField className="form-field-full" name="address" label="Service location / address" autoComplete="street-address" value={values.address} onChange={handleChange} error={errors.address || fieldErrors.address} />
          <DateTimeSelector
            date={values.date}
            timeSlot={values.timeSlot}
            minDate={getLocalDateString(new Date(), providerTimezone)}
            timeSlots={timeSlots}
            errors={{ ...errors, ...fieldErrors }}
            onChange={handleChange}
          />
          <FormField
            as="textarea"
            className="form-field-full"
            name="notes"
            label="Additional instructions"
            required={false}
            rows={3}
            value={values.notes}
            onChange={handleChange}
            hint="Optional. Do not include payment details."
            error={fieldErrors.instructions}
          />
        </div>
        {loadingSlots && <FormFeedback type="info">Checking provider availability…</FormFeedback>}
        {slotsError && <FormFeedback type="error">{slotsError}</FormFeedback>}
        {!loadingSlots && values.date && !slotsError && timeSlots.length === 0 && (
          <FormFeedback type="info">No appointment slots are available on this date. Try another date.</FormFeedback>
        )}
      </section>

      <p className="booking-demo-warning">Submitting creates a backend booking request with pending status. It does not collect payment or imply provider acceptance.</p>
      <Button className="booking-submit-button" type="submit" disabled={submitting || loadingSlots}>
        Review booking request
      </Button>
    </form>
  )
}
