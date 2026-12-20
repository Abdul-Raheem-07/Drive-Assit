import { describe, expect, it } from 'vitest'
import { buildComparisonRows, getPriceDifference, groupComparisonRows, MISSING_VALUE } from './comparison'

const sampleCars = [
  {
    brand: 'Drive Assist Demo',
    model: 'Comet 1.5',
    variant: 'Base',
    manufacturing_year: 2024,
    price: 4250000,
    price_min: 4250000,
    price_max: 4250000,
    currency: 'PKR',
    fuel_type: 'Petrol',
    engine_capacity_cc: 1498,
    transmission: 'Automatic',
    fuel_efficiency: 14.5,
    fuel_efficiency_unit: 'km/l',
    seating_capacity: 5,
    body_type: 'Sedan',
    additional_specifications: { Drivetrain: 'FWD (sample)' },
  },
  {
    brand: 'Drive Assist Demo',
    model: 'Volt E1',
    variant: null,
    manufacturing_year: 2025,
    price: 6200000,
    price_min: 6000000,
    price_max: 6200000,
    currency: 'PKR',
    fuel_type: 'Electric',
    engine_capacity_cc: null,
    transmission: 'Single-speed',
    fuel_efficiency: 16.8,
    fuel_efficiency_unit: 'kWh/100 km',
    seating_capacity: 5,
    body_type: 'Hatchback',
    additional_specifications: { Drivetrain: 'FWD (sample)', Battery: '45 kWh (sample)' },
  },
]

describe('buildComparisonRows', () => {
  it('marks available specification differences and keeps missing values explicit', () => {
    const rows = buildComparisonRows(sampleCars)
    const byKey = Object.fromEntries(rows.map((row) => [row.key, row]))

    expect(byKey.fuel_type.isDifferent).toBe(true)
    expect(byKey.fuel_efficiency.isDifferent).toBe(true)
    expect(byKey.engine_capacity_cc.values[1]).toBe(MISSING_VALUE)
    expect(byKey.engine_capacity_cc.isDifferent).toBe(false)
    expect(byKey['additional-battery'].values[0]).toBe(MISSING_VALUE)
    expect(byKey['additional-battery'].isDifferent).toBe(false)
  })

  it('does not highlight a row when provided values are equal', () => {
    const rows = buildComparisonRows(sampleCars)
    const seats = rows.find((row) => row.key === 'seating_capacity')

    expect(seats.values).toEqual(['5 seats', '5 seats'])
    expect(seats.isDifferent).toBe(false)
  })

  it('formats market price ranges, missing years, variants, and price basis explicitly', () => {
    const rows = buildComparisonRows([
      { ...sampleCars[0], price: null, price_min: 10000000, price_max: 12000000, price_basis: 'used_market_asking', manufacturing_year: null },
      { ...sampleCars[1], price: null, price_min: 12500000, price_max: null, price_basis: 'ex_factory' },
    ])
    const byKey = Object.fromEntries(rows.map((row) => [row.key, row]))

    expect(byKey.price.values[0]).toContain('10,000,000')
    expect(byKey.price.values[0]).toContain('12,000,000')
    expect(byKey.price.values[1]).toContain('From')
    expect(byKey.price_basis.values[0]).toContain('not a confirmed sale')
    expect(byKey.manufacturing_year.values[0]).toBe(MISSING_VALUE)
    expect(byKey.variant.values[0]).toBe('Base')
  })
})

describe('comparison presentation helpers', () => {
  it('groups available specifications into readable table sections', () => {
    const rows = buildComparisonRows([
      {
        ...sampleCars[0],
        additional_specifications: {
          Dimensions: '3395 x 1475 x 1490 mm',
          'Airbags': '2',
        },
      },
      sampleCars[1],
    ])

    const sections = groupComparisonRows(rows)
    const sectionRows = Object.fromEntries(sections.map((section) => [section.title, section.rows]))

    expect(sectionRows['Basic Information'].map((row) => row.key)).toContain('brand')
    expect(sectionRows['Engine & Performance'].map((row) => row.label)).toContain('Battery')
    expect(sectionRows['Dimensions & Capacity'].map((row) => row.label)).toContain('Dimensions')
    expect(sectionRows['Safety & Features'].map((row) => row.label)).toContain('Airbags')
    expect(sectionRows['Price & Market Information'].map((row) => row.key)).toContain('price')
  })

  it('only calculates a starting-price gap when both cars use the same price basis', () => {
    expect(getPriceDifference([
      { id: 1, price_basis: 'ex_factory', price: 5000000 },
      { id: 2, price_basis: 'ex_factory', price_min: 6200000, price: null },
    ])).toEqual({ amount: 1200000, higherCarId: 2, priceBasis: 'ex_factory' })

    expect(getPriceDifference([
      { id: 1, price_basis: 'ex_factory', price: 5000000 },
      { id: 2, price_basis: 'used_market_asking', price_min: 6200000 },
    ])).toEqual({
      amount: null,
      reason: 'Price bases differ; these prices are not directly comparable.',
    })
  })

  it('does not calculate a price gap from missing values or different currencies', () => {
    expect(getPriceDifference([
      { price_basis: 'ex_factory', price: null },
      { price_basis: 'ex_factory', price_min: 6200000 },
    ])).toEqual({
      amount: null,
      reason: 'Not enough source-backed price data to calculate a difference.',
    })

    expect(getPriceDifference([
      { price_basis: 'ex_factory', price: 5000000, currency: 'PKR' },
      { price_basis: 'ex_factory', price: 60000, currency: 'USD' },
    ])).toEqual({
      amount: null,
      reason: 'Currencies differ; these prices are not directly comparable.',
    })
  })
})
