import { describe, expect, it } from 'vitest'
import { normalizeProvider, normalizeService } from './directory'

describe('service directory API mapping', () => {
  it('maps backend service fields to the existing service-card shape', () => {
    expect(normalizeService({
      id: 'ev-charging',
      category: 'EV Charging',
      image_url: '/charger.jpg',
      starting_price: '1800.00',
      provider_ids: ['voltway-charge'],
      locations: ['Lahore'],
      features: ['Inspection'],
      is_demo: true,
    })).toMatchObject({
      id: 'ev-charging',
      category: 'EV Charging',
      image: '/charger.jpg',
      startingPrice: 1800,
      providerIds: ['voltway-charge'],
      locations: ['Lahore'],
      features: ['Inspection'],
      is_demo: true,
    })
  })

  it('does not invent provider ratings when the API has no review data', () => {
    expect(normalizeProvider({
      id: 'voltway-charge',
      available: true,
      approval_status: 'approved',
      service_ids: ['ev-charging'],
    })).toMatchObject({
      id: 'voltway-charge',
      active: true,
      approvalStatus: 'Approved',
      rating: null,
      reviewCount: 0,
      serviceIds: ['ev-charging'],
    })
  })
})
