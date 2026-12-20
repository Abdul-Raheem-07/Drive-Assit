import { describe, expect, it } from 'vitest'
import { normalizeBooking } from './bookings'

describe('booking API mapping', () => {
  it('maps backend booking snapshots to the customer booking view shape', () => {
    expect(normalizeBooking({
      reference: 'DA-260101-ABC12345',
      service_id: 'ev-charging',
      provider_id: 'voltway-charge',
      date: '2027-01-15',
      time: '11:00',
      vehicle_make: 'Toyota',
      vehicle_model: 'Corolla',
      vehicle_registration: null,
      address: 'Lahore',
      instructions: null,
      service: { id: 'ev-charging', name: 'EV Charging', image_url: '/charger.jpg', duration_minutes: 60, is_demo: true },
      provider: { id: 'voltway-charge', name: 'VoltWay', location: 'Lahore' },
      customer: { name: 'A Customer', phone: '+92 300 1234567' },
      status: 'pending',
      price: 1800,
      created_at: '2026-12-21T10:00:00+05:00',
    })).toMatchObject({
      id: 'DA-260101-ABC12345',
      timeSlot: '11:00',
      serviceSnapshot: { name: 'EV Charging', image: '/charger.jpg' },
      providerSnapshot: { name: 'VoltWay', location: 'Lahore' },
      customerName: 'A Customer',
      vehicleMake: 'Toyota',
      isDemo: true,
    })
  })
})
