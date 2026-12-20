const MISSING_VALUE = 'Not available'

function formatPrice(car) {
  const format = (value) => {
    const currency = car.currency || 'PKR'
    const amount = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(Number(value))
    return currency === 'PKR' ? `PKR ${amount}` : new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(Number(value))
  }
  const minimum = car.price_min ?? car.price
  const maximum = car.price_max ?? car.price

  if (minimum === null || minimum === undefined) {
    return maximum === null || maximum === undefined ? MISSING_VALUE : `Up to ${format(maximum)}`
  }
  if (maximum === null || maximum === undefined) return `From ${format(minimum)}`
  if (Number(minimum) === Number(maximum)) return format(minimum)
  return `${format(minimum)} – ${format(maximum)}`
}

function formatEfficiency(car) {
  if (car.fuel_efficiency_min !== null && car.fuel_efficiency_min !== undefined) {
    const maximum = car.fuel_efficiency_max
    return maximum === null || maximum === undefined
      ? `From ${car.fuel_efficiency_min} ${car.fuel_efficiency_unit || ''}`.trim()
      : `${car.fuel_efficiency_min}–${maximum} ${car.fuel_efficiency_unit || ''}`.trim()
  }
  if (car.fuel_efficiency === null || car.fuel_efficiency === undefined) return MISSING_VALUE
  return `${car.fuel_efficiency} ${car.fuel_efficiency_unit || ''}`.trim()
}

function formatEngineCapacity(car) {
  if (car.engine_capacity_min_cc !== null && car.engine_capacity_min_cc !== undefined) {
    const maximum = car.engine_capacity_max_cc
    return maximum === null || maximum === undefined
      ? `From ${car.engine_capacity_min_cc} cc`
      : `${car.engine_capacity_min_cc}–${maximum} cc`
  }
  return car.engine_capacity_cc === null || car.engine_capacity_cc === undefined
    ? MISSING_VALUE
    : `${car.engine_capacity_cc} cc`
}

function valueFor(car, key) {
  const value = car[key]
  return value === null || value === undefined || value === '' ? MISSING_VALUE : String(value)
}

function hasDifference(values) {
  const presentValues = values
    .filter((value) => value !== MISSING_VALUE)
    .map((value) => value.trim().toLocaleLowerCase())
  return new Set(presentValues).size > 1
}

export function buildComparisonRows(cars) {
  const priceBasisLabels = {
    ex_factory: 'Ex-factory',
    used_market_asking: 'Used-market asking price (not a confirmed sale)',
  }
  const assemblyLabels = {
    local_assembly: 'Locally assembled',
    imported: 'Imported',
    unknown: 'Not available',
  }
  const specifications = [
    { key: 'brand', label: 'Brand', getValue: (car) => valueFor(car, 'brand') },
    { key: 'model', label: 'Model', getValue: (car) => valueFor(car, 'model') },
    { key: 'variant', label: 'Variant', getValue: (car) => valueFor(car, 'variant') },
    { key: 'manufacturing_year', label: 'Manufacturing year', getValue: (car) => valueFor(car, 'manufacturing_year') },
    { key: 'price', label: 'Price', getValue: formatPrice },
    { key: 'price_basis', label: 'Price basis', getValue: (car) => priceBasisLabels[car.price_basis] || MISSING_VALUE },
    { key: 'assembly_status', label: 'Assembly / import status', getValue: (car) => assemblyLabels[car.assembly_status] || MISSING_VALUE },
    { key: 'fuel_type', label: 'Fuel type', getValue: (car) => valueFor(car, 'fuel_type') },
    { key: 'engine_capacity_cc', label: 'Engine capacity', getValue: formatEngineCapacity },
    { key: 'transmission', label: 'Transmission', getValue: (car) => valueFor(car, 'transmission') },
    { key: 'fuel_efficiency', label: 'Mileage / fuel efficiency', getValue: formatEfficiency },
    { key: 'seating_capacity', label: 'Seating capacity', getValue: (car) => {
      const value = valueFor(car, 'seating_capacity')
      return value === MISSING_VALUE ? value : `${value} seats`
    } },
    { key: 'body_type', label: 'Body type', getValue: (car) => valueFor(car, 'body_type') },
  ]

  const rows = specifications.map((specification) => {
    const values = cars.map(specification.getValue)
    return { ...specification, values, isDifferent: hasDifference(values) }
  })
  const additionalKeys = new Map()

  cars.forEach((car) => {
    Object.keys(car.additional_specifications || {}).forEach((key) => {
      const normalized = key.trim().toLocaleLowerCase()
      if (normalized && !additionalKeys.has(normalized)) additionalKeys.set(normalized, key)
    })
  })

  additionalKeys.forEach((label, normalizedKey) => {
    const values = cars.map((car) => {
      const entry = Object.entries(car.additional_specifications || {})
        .find(([key]) => key.trim().toLocaleLowerCase() === normalizedKey)
      return entry && entry[1] !== null && entry[1] !== undefined && entry[1] !== ''
        ? String(entry[1])
        : MISSING_VALUE
    })
    rows.push({
      key: `additional-${normalizedKey}`,
      label,
      values,
      isDifferent: hasDifference(values),
    })
  })

  return rows
}

export function groupComparisonRows(rows) {
  const sections = [
    { title: 'Basic Information', matches: (row) => ['brand', 'model', 'variant', 'manufacturing_year', 'assembly_status'].includes(row.key) },
    { title: 'Engine & Performance', matches: (row) => row.key === 'engine_capacity_cc' || /motor|battery|power|torque|horsepower/i.test(row.label) },
    { title: 'Transmission & Fuel', matches: (row) => ['transmission', 'fuel_type', 'fuel_efficiency'].includes(row.key) },
    {
      title: 'Dimensions & Capacity',
      matches: (row) => ['seating_capacity', 'body_type'].includes(row.key) || /dimension|wheelbase|ground clearance|boot|cargo|seat|length|width|height/i.test(row.label),
    },
    { title: 'Safety & Features', matches: (row) => row.key.startsWith('additional-') },
    { title: 'Price & Market Information', matches: (row) => ['price', 'price_basis'].includes(row.key) },
  ]

  return sections
    .map((section) => ({ title: section.title, rows: rows.filter(section.matches) }))
    .filter((section) => section.rows.length > 0)
}

export function getPriceDifference(cars) {
  if (!Array.isArray(cars) || cars.length < 2) {
    return { amount: null, reason: 'Add two cars to compare prices.' }
  }

  const [first, second] = cars
  const supportedPriceBases = ['ex_factory', 'used_market_asking']
  if (
    !supportedPriceBases.includes(first.price_basis)
    || first.price_basis !== second.price_basis
  ) {
    return { amount: null, reason: 'Price bases differ; these prices are not directly comparable.' }
  }

  const firstCurrency = first.currency || 'PKR'
  const secondCurrency = second.currency || 'PKR'
  if (firstCurrency !== secondCurrency) {
    return { amount: null, reason: 'Currencies differ; these prices are not directly comparable.' }
  }

  const firstValue = first.price_min ?? first.price
  const secondValue = second.price_min ?? second.price
  if (firstValue === null || firstValue === undefined || firstValue === '' || secondValue === null || secondValue === undefined || secondValue === '') {
    return { amount: null, reason: 'Not enough source-backed price data to calculate a difference.' }
  }

  const firstPrice = Number(firstValue)
  const secondPrice = Number(secondValue)
  if (!Number.isFinite(firstPrice) || !Number.isFinite(secondPrice)) {
    return { amount: null, reason: 'Not enough source-backed price data to calculate a difference.' }
  }

  return {
    amount: Math.abs(firstPrice - secondPrice),
    higherCarId: firstPrice > secondPrice ? first.id : secondPrice > firstPrice ? second.id : null,
    priceBasis: first.price_basis,
  }
}

export { MISSING_VALUE }
