import { describe, expect, it } from 'vitest'
import { normalizeProvider, normalizeService } from './directory'
import { filterProviders } from '../utils/filterDirectory'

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

  it('uses backend ratings, prices, and linked service categories for provider discovery', () => {
    const provider = normalizeProvider({
      id: 'multi-service-demo',
      available: true,
      average_rating: '4.5',
      reviews_count: 8,
      starting_price: '1500.00',
      service_ids: ['battery-check'],
      service_categories: [{ id: 'battery-electrical', name: 'Battery & Electrical' }],
    })

    expect(provider).toMatchObject({
      rating: 4.5,
      reviewCount: 8,
      startingPrice: 1500,
      serviceCategoryIds: ['battery-electrical'],
    })
    expect(filterProviders([provider], {
      category: 'battery-electrical',
      minRating: '4',
      minPrice: '1000',
      maxPrice: '2000',
    })).toEqual([provider])
    expect(filterProviders([provider], { category: 'repair' })).toEqual([])
  })
})
