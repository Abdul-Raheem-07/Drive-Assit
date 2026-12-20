import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Check, Clock3, Wrench } from 'lucide-react'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import FormField from '../../../components/auth/FormField'
import PageLoader from '../../../components/common/PageLoader'
import { listProviderBookings, decideProviderBooking, updateProviderBookingStatus } from '../../bookings/api/bookings'
import BookingStatusBadge from '../../bookings/components/BookingStatusBadge'
import { getLocalDateString } from '../../bookings/utils/bookingValidation'
import {
  addProviderAvailabilityBlock,
  getProviderAvailability,
  getProviderDashboard,
  getProviderServices,
  removeProviderAvailabilityBlock,
  saveProviderAvailability,
  saveProviderServices,
  updateProviderProfile,
} from '../api/provider'

const serviceCategories = [
  ['repair', 'Repair & Maintenance'],
  ['towing', 'Roadside Assistance'],
  ['ev-charging', 'EV Charging'],
  ['tyres', 'Tyres & Wheels'],
  ['inspection', 'Inspection & Diagnostics'],
  ['detailing', 'Cleaning & Detailing'],
  ['battery-electrical', 'Battery & Electrical'],
  ['other', 'Other Automotive Services'],
]

const weekdays = [
  [1, 'Monday'],
  [2, 'Tuesday'],
  [3, 'Wednesday'],
  [4, 'Thursday'],
  [5, 'Friday'],
  [6, 'Saturday'],
  [7, 'Sunday'],
]

function firstError(error) {
  const fieldMessage = Object.values(error.errors || {}).flat()[0]
  return fieldMessage || error.message
}

function localTime(value) {
  return String(value || '').slice(0, 5)
}

export default function ProviderDashboardPage() {
  const [dashboard, setDashboard] = useState(null)
  const [bookings, setBookings] = useState([])
  const [assignedServices, setAssignedServices] = useState([])
  const [catalog, setCatalog] = useState([])
  const [availability, setAvailability] = useState({ weekly_slots: [], blocks: [], timezone: 'Asia/Karachi' })
  const [profile, setProfile] = useState(null)
  const [newSlot, setNewSlot] = useState({ weekday: '1', start_time: '09:00' })
  const [newBlock, setNewBlock] = useState({ date: '', all_day: false, start_time: '09:00', end_time: '10:00', reason: '' })
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const approved = dashboard?.provider?.approval_status === 'approved' && dashboard?.provider?.is_active
  const selectedServices = useMemo(() => new Map(
    assignedServices.map((service) => [service.id, service]),
  ), [assignedServices])

  async function loadPortal(isActive = () => true) {
    setError('')
    const data = await getProviderDashboard()
    if (!isActive()) return
    setDashboard(data)
    setProfile({
      business_name: data.provider.name || '',
      service_category: data.provider.service_category || 'other',
      description: data.provider.description || '',
      address: data.provider.address || '',
      city: data.provider.location || '',
    })
    const [serviceData, availabilityData] = await Promise.all([
      getProviderServices(),
      getProviderAvailability(),
    ])
    if (!isActive()) return
    setAssignedServices(serviceData.assigned)
    setCatalog(serviceData.catalog)
    setAvailability({
      ...availabilityData,
      weekly_slots: (availabilityData.weekly_slots || []).map((slot) => ({
        ...slot,
        start_time: localTime(slot.start_time),
      })),
    })
    const records = data.provider.approval_status === 'approved' && data.provider.is_active
      ? await listProviderBookings()
      : []
    if (isActive()) setBookings(records)
  }

  useEffect(() => {
    let active = true
    loadPortal(() => active)
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  async function runAction(action, successMessage) {
    setWorking(true)
    setError('')
    setNotice('')
    try {
      await action()
      setNotice(successMessage)
    } catch (requestError) {
      setError(firstError(requestError))
    } finally {
      setWorking(false)
    }
  }

  async function saveProfile(event) {
    event.preventDefault()
    await runAction(async () => {
      const updated = await updateProviderProfile(profile)
      setDashboard((current) => ({ ...current, provider: updated }))
      setProfile({
        business_name: updated.name || '',
        service_category: updated.service_category || 'other',
        description: updated.description || '',
        address: updated.address || '',
        city: updated.location || '',
      })
    }, 'Business profile saved.')
  }

  async function saveServices(event) {
    event.preventDefault()
    if (!assignedServices.length) {
      setError('Select at least one service before saving.')
      return
    }
    await runAction(async () => {
      const saved = await saveProviderServices(assignedServices.map((service) => ({
        id: service.id,
        price: Number(service.price),
        duration_minutes: Number(service.durationMinutes),
      })))
      setAssignedServices(saved)
    }, 'Service list and pricing saved.')
  }

  async function saveWeeklyAvailability(event) {
    event.preventDefault()
    await runAction(async () => {
      const saved = await saveProviderAvailability(availability.weekly_slots.map(({ weekday, start_time }) => ({
        weekday: Number(weekday),
        start_time: localTime(start_time),
      })))
      setAvailability((current) => ({
        ...current,
        weekly_slots: (saved.weekly_slots || []).map((slot) => ({ ...slot, start_time: localTime(slot.start_time) })),
      }))
    }, 'Weekly availability saved.')
  }

  async function addWeeklySlot(event) {
    event.preventDefault()
    if (availability.weekly_slots.some((slot) => Number(slot.weekday) === Number(newSlot.weekday)
      && localTime(slot.start_time) === newSlot.start_time)) {
      setError('That weekday and time are already in your availability.')
      return
    }
    setAvailability((current) => ({
      ...current,
      weekly_slots: [...current.weekly_slots, {
        weekday: Number(newSlot.weekday),
        start_time: newSlot.start_time,
      }].sort((first, second) => first.weekday - second.weekday || first.start_time.localeCompare(second.start_time)),
    }))
  }

  async function createBlock(event) {
    event.preventDefault()
    await runAction(async () => {
      await addProviderAvailabilityBlock(newBlock)
      const saved = await getProviderAvailability()
      setAvailability((current) => ({ ...current, ...saved }))
      setNewBlock((current) => ({ ...current, date: '', reason: '' }))
    }, 'Unavailable period added.')
  }

  async function deleteBlock(blockId) {
    await runAction(async () => {
      await removeProviderAvailabilityBlock(blockId)
      setAvailability((current) => ({
        ...current,
        blocks: current.blocks.filter((block) => block.id !== blockId),
      }))
    }, 'Unavailable period removed.')
  }

  async function changeBooking(booking, action, value) {
    await runAction(async () => {
      const updated = action === 'decision'
        ? await decideProviderBooking(booking.id, value)
        : await updateProviderBookingStatus(booking.id, value)
      setBookings((current) => current.map((item) => item.id === updated.id ? updated : item))
    }, 'Booking status updated.')
  }

  function toggleService(service, checked) {
    setAssignedServices((current) => {
      if (!checked) return current.filter((item) => item.id !== service.id)
      if (current.some((item) => item.id === service.id)) return current
      return [...current, {
        ...service,
        price: service.startingPrice,
        durationMinutes: service.duration_minutes || 60,
      }]
    })
  }

  function updateServiceField(serviceId, field, value) {
    setAssignedServices((current) => current.map((service) => service.id === serviceId
      ? { ...service, [field]: value }
      : service))
  }

  if (loading) return <PageLoader />

  if (error && !dashboard) {
    return <Container className="service-page"><FormFeedback type="error">{error}</FormFeedback></Container>
  }

  const provider = dashboard.provider
  const providerStatus = provider.approval_status

  return (
    <Container className="service-page provider-portal">
      <header className="service-page-heading service-page-heading-compact">
        <div>
          <p className="eyebrow">Provider portal · Backend-connected</p>
          <h1>{provider.name || 'Provider dashboard'}</h1>
          <p>Manage your business profile, service prices, schedule, and booking requests.</p>
        </div>
        <span className={`provider-portal-status provider-portal-status-${providerStatus}`}>{providerStatus}</span>
      </header>
      {error && <FormFeedback type="error">{error}</FormFeedback>}
      {notice && <FormFeedback type="success">{notice}</FormFeedback>}
      {providerStatus !== 'approved' && (
        <FormFeedback type="info">
          Your provider account is {providerStatus}. Provider approval and activation are managed separately; booking actions and public listings are unavailable until approved.
        </FormFeedback>
      )}

      <section className="provider-portal-stats" aria-label="Booking totals">
        <article><span>Pending requests</span><strong>{dashboard.booking_counts.pending}</strong></article>
        <article><span>Active bookings</span><strong>{dashboard.booking_counts.active}</strong></article>
        <article><span>Completed bookings</span><strong>{dashboard.booking_counts.completed}</strong></article>
      </section>

      <section className="provider-portal-section" aria-labelledby="provider-bookings-title">
        <div className="provider-portal-section-heading">
          <div><p className="eyebrow">Customer requests</p><h2 id="provider-bookings-title">Bookings</h2></div>
          <span>{bookings.length} records</span>
        </div>
        {bookings.length ? (
          <div className="provider-portal-bookings">
            {bookings.map((booking) => (
              <article className="provider-portal-booking" key={booking.id}>
                <div className="provider-portal-booking-header">
                  <div><span className="card-kicker">{booking.id}</span><h3>{booking.serviceSnapshot.name}</h3></div>
                  <BookingStatusBadge status={booking.status} />
                </div>
                <p>{booking.customerName} · {booking.vehicleMake} {booking.vehicleModel}</p>
                <p><CalendarDays size={15} aria-hidden="true" /> {booking.date} at {booking.timeSlot} ({booking.timezone})</p>
                <p><Wrench size={15} aria-hidden="true" /> {booking.address}</p>
                {booking.notes && <p>Customer instructions: {booking.notes}</p>}
                <div className="provider-portal-actions">
                  {booking.status === 'pending' && <>
                    <button className="button button-primary" type="button" disabled={working || !approved} onClick={() => changeBooking(booking, 'decision', 'accept')}><Check size={15} /> Accept</button>
                    <button className="button button-secondary" type="button" disabled={working || !approved} onClick={() => changeBooking(booking, 'decision', 'reject')}>Reject</button>
                  </>}
                  {booking.status === 'accepted' && <button className="button button-primary" type="button" disabled={working || !approved} onClick={() => changeBooking(booking, 'status', 'in_progress')}>Mark in progress</button>}
                  {booking.status === 'in_progress' && <button className="button button-primary" type="button" disabled={working || !approved} onClick={() => changeBooking(booking, 'status', 'completed')}>Mark completed</button>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="provider-portal-empty">{providerStatus === 'approved' ? 'No booking requests have been received.' : 'Booking requests will appear here after provider approval.'}</p>
        )}
      </section>

      <section className="provider-portal-section" aria-labelledby="provider-profile-title">
        <div className="provider-portal-section-heading"><div><p className="eyebrow">Public listing</p><h2 id="provider-profile-title">Business profile</h2></div></div>
        <form className="provider-portal-form" onSubmit={saveProfile}>
          <div className="auth-fields-grid">
            <FormField name="business_name" label="Business name" value={profile.business_name} onChange={(event) => setProfile((current) => ({ ...current, business_name: event.target.value }))} />
            <FormField as="select" name="service_category" label="Primary category" value={profile.service_category} onChange={(event) => setProfile((current) => ({ ...current, service_category: event.target.value }))} options={serviceCategories.map(([value, label]) => ({ value, label }))} />
            <FormField name="city" label="City" value={profile.city} onChange={(event) => setProfile((current) => ({ ...current, city: event.target.value }))} />
            <FormField className="form-field-full" name="address" label="Business address" value={profile.address} onChange={(event) => setProfile((current) => ({ ...current, address: event.target.value }))} />
            <FormField as="textarea" className="form-field-full" name="description" label="Business description" required={false} rows={4} value={profile.description} onChange={(event) => setProfile((current) => ({ ...current, description: event.target.value }))} />
          </div>
          <button className="button button-primary" type="submit" disabled={working}>Save profile</button>
        </form>
      </section>

      <section className="provider-portal-section" aria-labelledby="provider-services-title">
        <div className="provider-portal-section-heading"><div><p className="eyebrow">Service catalogue</p><h2 id="provider-services-title">Services and pricing</h2></div></div>
        <form onSubmit={saveServices}>
          <div className="provider-portal-service-list">
            {catalog.map((service) => {
              const assigned = selectedServices.get(service.id)
              return (
                <article className="provider-portal-service" key={service.id}>
                  <label><input type="checkbox" checked={Boolean(assigned)} onChange={(event) => toggleService(service, event.target.checked)} /> <span><strong>{service.name}</strong><small>{service.category}</small></span></label>
                  {assigned && <div className="provider-portal-service-fields">
                    <FormField name={`price-${service.id}`} label="Price (PKR)" type="number" min="0" step="0.01" value={assigned.price} onChange={(event) => updateServiceField(service.id, 'price', event.target.value)} />
                    <FormField name={`duration-${service.id}`} label="Duration (minutes)" type="number" min="5" max="1440" step="5" value={assigned.durationMinutes} onChange={(event) => updateServiceField(service.id, 'durationMinutes', event.target.value)} />
                  </div>}
                </article>
              )
            })}
          </div>
          <button className="button button-primary provider-portal-save-button" type="submit" disabled={working || !approved}>Save services and prices</button>
          {!approved && <p className="provider-portal-help">Service listings can be edited after approval.</p>}
        </form>
      </section>

      <section className="provider-portal-section" aria-labelledby="provider-availability-title">
        <div className="provider-portal-section-heading"><div><p className="eyebrow">Schedule</p><h2 id="provider-availability-title">Weekly availability</h2></div><span>{availability.timezone}</span></div>
        <form className="provider-portal-add-slot" onSubmit={addWeeklySlot}>
          <FormField as="select" name="weekday" label="Weekday" value={newSlot.weekday} onChange={(event) => setNewSlot((current) => ({ ...current, weekday: event.target.value }))} options={weekdays.map(([value, label]) => ({ value: String(value), label }))} />
          <FormField name="start_time" label="Start time" type="time" value={newSlot.start_time} onChange={(event) => setNewSlot((current) => ({ ...current, start_time: event.target.value }))} />
          <button className="button button-secondary" type="submit" disabled={!approved}>Add time</button>
        </form>
        <div className="provider-portal-slots">
          {availability.weekly_slots.map((slot, index) => (
            <span key={slot.id || `${slot.weekday}-${slot.start_time}`}>
              {weekdays.find(([day]) => day === Number(slot.weekday))?.[1]} · {localTime(slot.start_time)}
              <button type="button" aria-label={`Remove ${slot.start_time} slot`} disabled={!approved} onClick={() => setAvailability((current) => ({ ...current, weekly_slots: current.weekly_slots.filter((_, itemIndex) => itemIndex !== index) }))}>×</button>
            </span>
          ))}
          {!availability.weekly_slots.length && <p>No weekly availability set.</p>}
        </div>
        <button className="button button-primary" type="button" disabled={working || !approved} onClick={saveWeeklyAvailability}>Save weekly schedule</button>

        <div className="provider-portal-blocks">
          <h3><Clock3 size={17} aria-hidden="true" /> Unavailable periods</h3>
          <form className="provider-portal-block-form" onSubmit={createBlock}>
            <FormField name="block-date" label="Date" type="date" min={getLocalDateString(new Date(), availability.timezone)} value={newBlock.date} onChange={(event) => setNewBlock((current) => ({ ...current, date: event.target.value }))} />
            <label className="provider-portal-checkbox"><input type="checkbox" checked={newBlock.all_day} onChange={(event) => setNewBlock((current) => ({ ...current, all_day: event.target.checked }))} /> All day</label>
            {!newBlock.all_day && <>
              <FormField name="block-start" label="Start time" type="time" value={newBlock.start_time} onChange={(event) => setNewBlock((current) => ({ ...current, start_time: event.target.value }))} />
              <FormField name="block-end" label="End time" type="time" value={newBlock.end_time} onChange={(event) => setNewBlock((current) => ({ ...current, end_time: event.target.value }))} />
            </>}
            <FormField name="block-reason" label="Reason (optional)" required={false} value={newBlock.reason} onChange={(event) => setNewBlock((current) => ({ ...current, reason: event.target.value }))} />
            <button className="button button-secondary" type="submit" disabled={!approved || working}>Add unavailable period</button>
          </form>
          {availability.blocks.map((block) => (
            <div className="provider-portal-block" key={block.id}>
              <span>{new Date(block.starts_at).toLocaleString('en-PK', { timeZone: availability.timezone, dateStyle: 'medium', timeStyle: 'short' })} – {new Date(block.ends_at).toLocaleString('en-PK', { timeZone: availability.timezone, dateStyle: 'medium', timeStyle: 'short' })} {block.reason && `· ${block.reason}`}</span>
              <button className="button button-secondary" type="button" disabled={!approved || working} onClick={() => deleteBlock(block.id)}>Remove</button>
            </div>
          ))}
        </div>
      </section>
    </Container>
  )
}
