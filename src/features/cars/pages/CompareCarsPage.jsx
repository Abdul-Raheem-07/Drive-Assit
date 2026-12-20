import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeftRight,
  CarFront,
  Check,
  Fuel,
  Gauge,
  Info,
  Plus,
  Search,
  X,
} from 'lucide-react'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import { compareCars, getCar, listCars } from '../api/cars'
import { buildComparisonRows, getPriceDifference, groupComparisonRows, MISSING_VALUE } from '../utils/comparison'

const MAX_COMPARISON_CARS = 4
const PRICE_BASIS_LABELS = {
  ex_factory: 'Official ex-factory price',
  used_market_asking: 'Used-market asking price',
}
const OVERVIEW_PRIORITY = [
  'fuel_type',
  'engine_capacity_cc',
  'transmission',
  'fuel_efficiency',
  'seating_capacity',
  'body_type',
]

function carName(car) {
  const variant = car.variant ? ` ${car.variant}` : ''
  const year = car.manufacturing_year ? ` (${car.manufacturing_year})` : ''
  return `${car.brand} ${car.model}${variant}${year}`
}

function formatCurrency(value, currency = 'PKR') {
  if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value))) {
    return MISSING_VALUE
  }

  if (currency === 'PKR') {
    return `PKR ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(Number(value))}`
  }

  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value))
}

function formatMarketPrice(car) {
  const minimum = car.price_min ?? car.price
  const maximum = car.price_max ?? car.price
  const currency = car.currency || 'PKR'

  if (minimum === null || minimum === undefined) {
    return maximum === null || maximum === undefined
      ? MISSING_VALUE
      : `Up to ${formatCurrency(maximum, currency)}`
  }
  if (maximum === null || maximum === undefined) return `From ${formatCurrency(minimum, currency)}`
  if (Number(minimum) === Number(maximum)) return formatCurrency(minimum, currency)
  return `${formatCurrency(minimum, currency)} – ${formatCurrency(maximum, currency)}`
}

function formatEngine(car) {
  if (car.engine_capacity_min_cc !== null && car.engine_capacity_min_cc !== undefined) {
    return car.engine_capacity_max_cc === null || car.engine_capacity_max_cc === undefined
      ? `From ${car.engine_capacity_min_cc} cc`
      : `${car.engine_capacity_min_cc}–${car.engine_capacity_max_cc} cc`
  }
  return car.engine_capacity_cc === null || car.engine_capacity_cc === undefined
    ? MISSING_VALUE
    : `${car.engine_capacity_cc} cc`
}

function formatEfficiency(car) {
  if (car.fuel_efficiency_min !== null && car.fuel_efficiency_min !== undefined) {
    const maximum = car.fuel_efficiency_max
    const unit = car.fuel_efficiency_unit || ''
    return maximum === null || maximum === undefined
      ? `From ${car.fuel_efficiency_min} ${unit}`.trim()
      : `${car.fuel_efficiency_min}–${maximum} ${unit}`.trim()
  }
  if (car.fuel_efficiency === null || car.fuel_efficiency === undefined) return MISSING_VALUE
  return `${car.fuel_efficiency} ${car.fuel_efficiency_unit || ''}`.trim()
}

function VehicleArtwork({ car, compact = false }) {
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [car?.image_url])

  return (
    <div className={`compare-car-artwork${compact ? ' is-compact' : ''}`}>
      {car?.image_url && !imageFailed ? (
        <img
          src={car.image_url}
          alt={`${car.brand} ${car.model}`}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="compare-car-artwork-fallback" aria-label="Vehicle image not available">
          <CarFront size={compact ? 34 : 50} aria-hidden="true" />
          <span>Image not available</span>
        </div>
      )}
    </div>
  )
}

function EmptyCarSlot({ index, onChoose }) {
  return (
    <button className="compare-car-empty-slot" type="button" onClick={onChoose}>
      <span className="compare-slot-index">0{index + 1}</span>
      <span className="compare-empty-plus"><Plus size={21} aria-hidden="true" /></span>
      <strong>Choose a car</strong>
      <span>Search the catalog to add a vehicle</span>
    </button>
  )
}

function SelectedCarCard({ car, index, catalog, selectedIds, onRemove, onReplace }) {
  const replacementOptions = catalog.filter((candidate) => (
    Number(candidate.id) !== Number(car.id) && !selectedIds.includes(Number(candidate.id))
  ))
  const basis = PRICE_BASIS_LABELS[car.price_basis] || 'Price basis not available'

  return (
    <article className="compare-selected-car">
      <div className="compare-selected-car-visual">
        <VehicleArtwork car={car} />
        {car.is_demo && <span className="compare-demo-badge">Demo record</span>}
        <span className="compare-car-index">CAR 0{index + 1}</span>
        <button
          className="compare-remove-car"
          type="button"
          onClick={() => onRemove(Number(car.id))}
          aria-label={`Remove ${car.brand} ${car.model}`}
        >
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="compare-selected-car-content">
        <div className="compare-car-heading">
          <span className="compare-car-brand">{car.brand}</span>
          <h3>{car.model}</h3>
          <p>{car.variant || 'Variant not available'}{car.manufacturing_year ? ` · ${car.manufacturing_year}` : ''}</p>
        </div>
        <div className="compare-car-price-block">
          <span>Listed price</span>
          <strong>{formatMarketPrice(car)}</strong>
          <small>{basis}{car.price_basis === 'used_market_asking' ? ' · asking, not sale price' : ''}</small>
        </div>
        <div className="compare-car-quick-specs">
          <span><Fuel size={15} aria-hidden="true" />{car.fuel_type || MISSING_VALUE}</span>
          <span><Gauge size={15} aria-hidden="true" />{formatEngine(car)}</span>
        </div>
        <label className="compare-replace-control">
          <span>Replace vehicle</span>
          <select
            aria-label={`Replace ${car.brand} ${car.model}`}
            value={car.id}
            onChange={(event) => onReplace(Number(car.id), event.target.value)}
          >
            <option value={car.id}>{carName(car)}</option>
            {replacementOptions.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>{carName(candidate)}</option>
            ))}
          </select>
        </label>
      </div>
    </article>
  )
}

function ComparisonTableSkeleton({ count }) {
  return (
    <div className="compare-table-skeleton" role="status" aria-label="Loading comparison specifications">
      <p>Loading source-backed specifications…</p>
      {Array.from({ length: 5 }, (_, row) => (
        <div className="compare-skeleton-row" key={row}>
          <span />
          {Array.from({ length: count }, (_, column) => <span key={column} />)}
        </div>
      ))}
    </div>
  )
}

function ComparisonTable({ cars, sections }) {
  return (
    <div className="compare-table-scroll" role="region" aria-label="Detailed car comparison" tabIndex={0}>
      <table className="compare-spec-table" style={{ minWidth: `${230 + cars.length * 190}px` }}>
        <thead>
          <tr>
            <th scope="col">Specifications</th>
            {cars.map((car) => (
              <th scope="col" key={car.id}>
                <span>{car.brand}</span>
                <strong>{car.model}</strong>
                <small>{car.variant || 'Variant not available'}</small>
              </th>
            ))}
          </tr>
        </thead>
        {sections.map((section) => (
          <tbody key={section.title}>
            <tr className="compare-table-section">
              <th scope="colgroup" colSpan={cars.length + 1}>{section.title}</th>
            </tr>
            {section.rows.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.label}</th>
                {row.values.map((value, index) => (
                  <td
                    className={[
                      row.isDifferent && value !== MISSING_VALUE ? 'is-different' : '',
                      value === MISSING_VALUE ? 'is-unavailable' : '',
                    ].filter(Boolean).join(' ')}
                    key={`${row.key}-${cars[index].id}`}
                  >
                    <span>{value}</span>
                    {row.isDifferent && value !== MISSING_VALUE && (
                      <span className="compare-difference-label"><ArrowLeftRight size={12} aria-hidden="true" /> Different</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}

function SourceNotes({ cars }) {
  return (
    <section className="compare-source-notes" aria-labelledby="compare-sources-title">
      <div className="compare-source-heading">
        <div>
          <span className="compare-section-kicker">Transparency</span>
          <h3 id="compare-sources-title">Sources &amp; market notes</h3>
        </div>
        <p>Asking prices are not confirmed transaction values. Missing details are not estimated.</p>
      </div>
      <div className="compare-source-grid">
        {cars.map((car) => (
          <article className="compare-source-card" key={`source-${car.id}`}>
            <strong>{carName(car)}</strong>
            <p>
              {car.price_source_url
                ? <>Price source: <a href={car.price_source_url} target="_blank" rel="noreferrer">{car.price_source_name || 'View source'}</a></>
                : 'Price source: Not available'}
              {car.price_source_updated_at
                ? ` · Updated ${car.price_source_updated_at}`
                : car.price_source_name ? ' · Source update date not published' : ''}
              {car.price_checked_at ? ` · Checked ${car.price_checked_at}` : ''}
            </p>
            {car.spec_source_url && (
              <p>
                Specifications: <a href={car.spec_source_url} target="_blank" rel="noreferrer">{car.spec_source_name || 'View source'}</a>
                {car.spec_source_updated_at ? ` · Updated ${car.spec_source_updated_at}` : car.spec_checked_at ? ` · Checked ${car.spec_checked_at}` : ''}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

export default function CompareCarsPage() {
  const [search, setSearch] = useState('')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [fuelType, setFuelType] = useState('')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [catalog, setCatalog] = useState([])
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [catalogError, setCatalogError] = useState('')
  const [catalogReloadCount, setCatalogReloadCount] = useState(0)
  const [candidateId, setCandidateId] = useState('')
  const [selectedIds, setSelectedIds] = useState([])
  const [selectedCars, setSelectedCars] = useState([])
  const [comparisonLoading, setComparisonLoading] = useState(false)
  const [comparisonError, setComparisonError] = useState('')
  const [comparisonReloadCount, setComparisonReloadCount] = useState(0)
  const priceRangeInvalid = priceMin !== '' && priceMax !== '' && Number(priceMin) > Number(priceMax)

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(async () => {
      if (priceRangeInvalid) {
        setCatalogLoading(false)
        setCatalogError('Minimum price cannot be greater than maximum price.')
        return
      }

      setCatalogLoading(true)
      setCatalogError('')
      try {
        const payload = await listCars({
          search: search.trim(),
          brand: brand.trim(),
          model: model.trim(),
          fuel_type: fuelType,
          price_min: priceMin,
          price_max: priceMax,
          per_page: 50,
        })
        if (active) setCatalog(Array.isArray(payload?.data) ? payload.data : [])
      } catch (error) {
        if (active) setCatalogError(error.message || 'Vehicle catalog could not be loaded.')
      } finally {
        if (active) setCatalogLoading(false)
      }
    }, search ? 250 : 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [search, brand, model, fuelType, priceMin, priceMax, priceRangeInvalid, catalogReloadCount])

  useEffect(() => {
    let active = true
    if (selectedIds.length === 0) {
      setSelectedCars([])
      setComparisonError('')
      setComparisonLoading(false)
      return () => { active = false }
    }

    setComparisonLoading(true)
    setComparisonError('')
    const request = selectedIds.length === 1
      ? getCar(selectedIds[0]).then((car) => car ? [car] : [])
      : compareCars(selectedIds)

    request
      .then((cars) => {
        if (!active) return
        setSelectedCars(cars)
        if (!selectedIds.every((id) => cars.some((car) => Number(car.id) === id))) {
          setComparisonError('One or more selected vehicles could not be loaded from the comparison API. Remove them or retry.')
        }
      })
      .catch((error) => {
        if (active) setComparisonError(error.message || 'Selected cars could not be compared.')
      })
      .finally(() => {
        if (active) setComparisonLoading(false)
      })

    return () => { active = false }
  }, [selectedIds, comparisonReloadCount])

  const comparisonRows = useMemo(() => buildComparisonRows(selectedCars), [selectedCars])
  const comparisonSections = useMemo(() => groupComparisonRows(comparisonRows), [comparisonRows])
  const selectableCars = useMemo(
    () => catalog.filter((car) => !selectedIds.includes(Number(car.id))),
    [catalog, selectedIds],
  )
  const orderedSelectedCars = useMemo(
    () => selectedIds.map((id) => selectedCars.find((car) => Number(car.id) === id)).filter(Boolean),
    [selectedCars, selectedIds],
  )
  const keyHighlights = useMemo(() => comparisonRows
    .filter((row) => (
      row.isDifferent
      && !['price', 'price_basis'].includes(row.key)
      && row.values.length >= 2
      && row.values.slice(0, 2).every((value) => value !== MISSING_VALUE)
    ))
    .sort((first, second) => {
      const firstPriority = OVERVIEW_PRIORITY.indexOf(first.key)
      const secondPriority = OVERVIEW_PRIORITY.indexOf(second.key)
      return (firstPriority < 0 ? Number.MAX_SAFE_INTEGER : firstPriority)
        - (secondPriority < 0 ? Number.MAX_SAFE_INTEGER : secondPriority)
    })
    .slice(0, 3), [comparisonRows])
  const priceDifference = useMemo(
    () => getPriceDifference(orderedSelectedCars.slice(0, 2)),
    [orderedSelectedCars],
  )
  const candidate = selectableCars.find((car) => String(car.id) === candidateId)
  const slotCount = Math.max(2, selectedIds.length)
  const hasCompleteComparison = selectedIds.length >= 2
    && orderedSelectedCars.length === selectedIds.length
    && !comparisonLoading
    && !comparisonError

  function addCar() {
    const id = Number(candidateId)
    if (!candidate || !Number.isSafeInteger(id) || id < 1 || selectedIds.includes(id) || selectedIds.length >= MAX_COMPARISON_CARS) return
    setSelectedCars((current) => [...current.filter((car) => Number(car.id) !== id), candidate])
    setSelectedIds((current) => [...current, id])
    setCandidateId('')
  }

  function removeCar(id) {
    setSelectedCars((current) => current.filter((car) => Number(car.id) !== id))
    setSelectedIds((current) => current.filter((selectedId) => selectedId !== id))
  }

  function replaceCar(currentId, replacementId) {
    const id = Number(replacementId)
    const replacement = catalog.find((car) => Number(car.id) === id)
    if (!replacement || !Number.isSafeInteger(id) || id < 1 || selectedIds.some((selectedId) => selectedId !== currentId && selectedId === id)) return
    setSelectedCars((current) => current.map((car) => Number(car.id) === currentId ? replacement : car))
    setSelectedIds((current) => current.map((selectedId) => selectedId === currentId ? id : selectedId))
  }

  function clearFilters() {
    setSearch('')
    setBrand('')
    setModel('')
    setFuelType('')
    setPriceMin('')
    setPriceMax('')
    setCandidateId('')
  }

  const hasActiveFilters = Boolean(search || brand || model || fuelType || priceMin || priceMax)

  return (
    <Container className="car-comparison-page">
      <header className="compare-page-header">
        <div className="compare-page-title">
          <span className="compare-eyebrow"><span /> DRIVE ASSIST · VEHICLE GUIDE</span>
          <h1>Compare Cars</h1>
          <p>Make a confident choice with a clear, side-by-side look at Pakistan-market vehicles.</p>
        </div>
        <div className="compare-count-card" aria-live="polite">
          <strong>{selectedIds.length}<span> / {MAX_COMPARISON_CARS}</span></strong>
          <span>vehicles selected</span>
        </div>
      </header>

      <aside className="compare-market-note" role="note">
        <Info size={18} aria-hidden="true" />
        <p><strong>Pakistan-market information.</strong> Prices retain their source basis; used-car figures are asking prices, not confirmed sale values. Missing or unverified specifications are not estimated.</p>
      </aside>

      <section className="compare-selection-section" aria-labelledby="compare-selection-title">
        <div className="compare-section-heading">
          <div>
            <span className="compare-section-kicker">01 · BUILD YOUR COMPARISON</span>
            <h2 id="compare-selection-title">Choose your vehicles</h2>
            <p>Search official and used-market catalog entries, then add two to four cars.</p>
          </div>
          <span className="compare-selection-limit">{selectedIds.length} of {MAX_COMPARISON_CARS} selected</span>
        </div>

        <div className="compare-picker-panel">
          <div className="compare-search-row">
            <label className="compare-main-search" htmlFor="comparison-car-search">
              <Search size={19} aria-hidden="true" />
              <input
                id="comparison-car-search"
                type="search"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setCandidateId('') }}
                placeholder="Search by make, model, or variant"
              />
            </label>
            <label className="compare-add-select" htmlFor="comparison-car-choice">
              <span className="sr-only">Choose a vehicle to add</span>
              <select
                id="comparison-car-choice"
                value={candidateId}
                onChange={(event) => setCandidateId(event.target.value)}
                disabled={catalogLoading || Boolean(catalogError) || selectedIds.length >= MAX_COMPARISON_CARS || selectableCars.length === 0}
              >
                <option value="">
                  {catalogLoading ? 'Loading catalog…' : selectableCars.length ? 'Select a matching car' : 'No more cars available'}
                </option>
                {selectableCars.map((car) => (
                  <option key={car.id} value={car.id}>{carName(car)} · {formatMarketPrice(car)}</option>
                ))}
              </select>
            </label>
            <button
              className="compare-add-button"
              type="button"
              onClick={addCar}
              disabled={!candidate || catalogLoading || Boolean(catalogError) || selectedIds.length >= MAX_COMPARISON_CARS}
            >
              <Plus size={17} aria-hidden="true" /> Add car
            </button>
          </div>

          <div className="compare-filter-grid">
            <label>
              <span>Brand</span>
              <input id="comparison-brand-filter" type="search" value={brand} onChange={(event) => setBrand(event.target.value)} placeholder="Any brand" />
            </label>
            <label>
              <span>Model or variant</span>
              <input id="comparison-model-filter" type="search" value={model} onChange={(event) => setModel(event.target.value)} placeholder="Any model" />
            </label>
            <label>
              <span>Fuel type</span>
              <select id="comparison-fuel-filter" value={fuelType} onChange={(event) => setFuelType(event.target.value)}>
                <option value="">All fuel types</option>
                {['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG', 'Other'].map((fuel) => <option key={fuel} value={fuel}>{fuel}</option>)}
              </select>
            </label>
            <label>
              <span>Min. price (PKR)</span>
              <input id="comparison-price-min" type="number" min="0" value={priceMin} onChange={(event) => setPriceMin(event.target.value)} placeholder="No minimum" />
            </label>
            <label>
              <span>Max. price (PKR)</span>
              <input id="comparison-price-max" type="number" min="0" value={priceMax} onChange={(event) => setPriceMax(event.target.value)} placeholder="No maximum" />
            </label>
            {hasActiveFilters && (
              <button className="compare-clear-filters" type="button" onClick={clearFilters}>Clear filters</button>
            )}
          </div>

          <div className="compare-catalog-status" aria-live="polite">
            {catalogLoading && <span role="status">Finding matching vehicles…</span>}
            {!catalogLoading && !catalogError && (
              <span>{selectableCars.length} {selectableCars.length === 1 ? 'vehicle' : 'vehicles'} available to add</span>
            )}
          </div>
          {catalogError && (
            <div className="compare-feedback-row">
              <FormFeedback type="error">{catalogError}</FormFeedback>
              {!priceRangeInvalid && (
                <button className="compare-retry-button" type="button" onClick={() => setCatalogReloadCount((count) => count + 1)}>
                  Try again
                </button>
              )}
            </div>
          )}
          {!catalogLoading && !catalogError && catalog.length === 0 && (
            <p className="compare-no-results">No vehicles match these filters. Adjust the search or clear filters.</p>
          )}
        </div>

        <div className="compare-selected-grid">
          {Array.from({ length: slotCount }, (_, index) => {
            const id = selectedIds[index]
            if (id === undefined) return <EmptyCarSlot key={`empty-${index}`} index={index} onChoose={() => document.getElementById('comparison-car-search')?.focus()} />

            const car = selectedCars.find((selected) => Number(selected.id) === id)
              || catalog.find((vehicle) => Number(vehicle.id) === id)

            if (!car) {
              return (
                <article className="compare-selected-car-skeleton" key={id} role="status" aria-label={`Loading selected car ${index + 1}`}>
                  <span /><span /><span />
                </article>
              )
            }

            return (
              <SelectedCarCard
                key={id}
                car={car}
                index={index}
                catalog={catalog}
                selectedIds={selectedIds}
                onRemove={removeCar}
                onReplace={replaceCar}
              />
            )
          })}
        </div>

        {selectedIds.length === 0 && (
          <div className="compare-empty-guidance">
            <CarFront size={20} aria-hidden="true" />
            <p><strong>Your comparison starts here.</strong> Add two cars to reveal their verified specifications and market context side by side.</p>
          </div>
        )}
        {selectedIds.length === 1 && (
          <div className="compare-empty-guidance">
            <Info size={19} aria-hidden="true" />
            <p><strong>Add one more vehicle.</strong> The detailed comparison appears when at least two cars are selected.</p>
          </div>
        )}
      </section>

      {comparisonError && (
        <div className="compare-feedback-row compare-comparison-error">
          <FormFeedback type="error">{comparisonError}</FormFeedback>
          <button className="compare-retry-button" type="button" onClick={() => setComparisonReloadCount((count) => count + 1)}>
            Retry comparison
          </button>
        </div>
      )}

      {selectedIds.length >= 2 && comparisonLoading && (
        <ComparisonTableSkeleton count={selectedIds.length} />
      )}

      {hasCompleteComparison && (
        <section className="compare-results-section" aria-label="Car comparison results">
          <div className="compare-section-heading compare-results-heading">
            <div>
              <span className="compare-section-kicker">02 · SIDE-BY-SIDE REVIEW</span>
              <h2>At a glance</h2>
              <p>Key differences are highlighted; values follow the catalog sources.</p>
            </div>
            <span className="compare-live-label"><Check size={14} aria-hidden="true" /> Catalog comparison</span>
          </div>

          <div className="compare-overview-grid">
            <article className="compare-price-overview">
              <span className="compare-overview-label">Starting price gap · first two cars</span>
              <strong>
                {priceDifference.amount === null
                  ? 'Not directly comparable'
                  : priceDifference.amount === 0
                    ? 'Same listed starting price'
                    : formatCurrency(priceDifference.amount)}
              </strong>
              <p>{priceDifference.amount === null
                ? priceDifference.reason
                : `Based on ${PRICE_BASIS_LABELS[priceDifference.priceBasis] || 'the same catalog price basis'}; not a transaction-price comparison.`}</p>
            </article>
            {keyHighlights.length > 0 ? keyHighlights.map((row) => (
              <article className="compare-highlight-card" key={`highlight-${row.key}`}>
                <span className="compare-overview-label">{row.label} · difference</span>
                <div>
                  {row.values.slice(0, 2).map((value, index) => (
                    <p key={`${row.key}-${orderedSelectedCars[index].id}`}>
                      <span>{orderedSelectedCars[index].brand} {orderedSelectedCars[index].model}</span>
                      <strong>{value}</strong>
                    </p>
                  ))}
                </div>
              </article>
            )) : (
              <article className="compare-highlight-card compare-no-differences">
                <span className="compare-overview-label">Specification highlights</span>
                <p>No verified differences are available for the selected specifications.</p>
              </article>
            )}
          </div>

          <div className="compare-details-heading">
            <div>
              <span className="compare-section-kicker">03 · DETAILED SPECIFICATIONS</span>
              <h2>Compare every detail</h2>
            </div>
            <p><span className="compare-difference-key"><ArrowLeftRight size={13} aria-hidden="true" /> Different</span> values are highlighted</p>
          </div>

          <ComparisonTable cars={orderedSelectedCars} sections={comparisonSections} />
          <SourceNotes cars={orderedSelectedCars} />
          <p className="compare-footnote"><Info size={14} aria-hidden="true" /> “Not available” means the catalog does not contain a verified value. Highlighting indicates reported values differ; it does not imply a performance recommendation.</p>
        </section>
      )}
    </Container>
  )
}
