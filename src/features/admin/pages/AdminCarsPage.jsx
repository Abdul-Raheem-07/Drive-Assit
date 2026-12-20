import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import FormFeedback from '../../../components/auth/FormFeedback'
import AdminConfirmDialog from '../components/AdminConfirmDialog'
import AdminDataTable from '../components/AdminDataTable'
import AdminListingControls from '../components/AdminListingControls'
import AdminPageIntro from '../components/AdminPageIntro'
import AdminPagination from '../components/AdminPagination'
import AdminRecordDialog from '../components/AdminRecordDialog'
import AdminStatusBadge from '../components/AdminStatusBadge'
import { useAdminData } from '../context/AdminDataContext'
import useAdminList from '../hooks/useAdminList'
import { formatAdminPrice } from '../utils/adminHelpers'

const fields = [
  { name: 'brand', label: 'Brand', required: true },
  { name: 'model', label: 'Model', required: true },
  { name: 'variant', label: 'Variant' },
  { name: 'manufacturing_year', label: 'Model year', type: 'number', min: 1886, step: 1 },
  { name: 'assembly_status', label: 'Assembly/import status', type: 'select', options: [
    { value: 'unknown', label: 'Not available' },
    { value: 'local_assembly', label: 'Locally assembled' },
    { value: 'imported', label: 'Imported' },
  ], defaultValue: 'unknown' },
  { name: 'price', label: 'Exact price (PKR)', type: 'number', min: 0 },
  { name: 'price_min', label: 'Price from (PKR)', type: 'number', min: 0 },
  { name: 'price_max', label: 'Price to (PKR)', type: 'number', min: 0 },
  { name: 'price_basis', label: 'Price basis', type: 'select', options: [
    { value: 'ex_factory', label: 'Ex-factory' },
    { value: 'used_market_asking', label: 'Used-market asking price' },
  ] },
  { name: 'price_source_name', label: 'Price source name' },
  { name: 'price_source_url', label: 'Price source URL', type: 'url' },
  { name: 'price_source_updated_at', label: 'Price source last updated', type: 'date' },
  { name: 'price_checked_at', label: 'Price checked on', type: 'date' },
  { name: 'spec_source_name', label: 'Specification source name' },
  { name: 'spec_source_url', label: 'Specification source URL', type: 'url' },
  { name: 'spec_source_updated_at', label: 'Specification source last updated', type: 'date' },
  { name: 'spec_checked_at', label: 'Specifications checked on', type: 'date' },
  { name: 'fuel_type', label: 'Fuel type', type: 'select', required: true, options: ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG', 'Other'] },
  { name: 'engine_capacity_cc', label: 'Engine capacity (cc)', type: 'number', min: 0, step: 1 },
  { name: 'engine_capacity_min_cc', label: 'Engine capacity from (cc)', type: 'number', min: 0, step: 1 },
  { name: 'engine_capacity_max_cc', label: 'Engine capacity to (cc)', type: 'number', min: 0, step: 1 },
  { name: 'transmission', label: 'Transmission', type: 'select', options: ['Not provided', 'Manual', 'Automatic', 'CVT', 'Single-speed', 'Other'], defaultValue: 'Not provided' },
  { name: 'fuel_efficiency', label: 'Fuel efficiency', type: 'number', min: 0 },
  { name: 'fuel_efficiency_min', label: 'Fuel efficiency from', type: 'number', min: 0 },
  { name: 'fuel_efficiency_max', label: 'Fuel efficiency to', type: 'number', min: 0 },
  { name: 'fuel_efficiency_unit', label: 'Efficiency unit', type: 'select', options: ['km/l', 'km/kg', 'kWh/100 km', 'km/kWh'] },
  { name: 'seating_capacity', label: 'Seating capacity', type: 'number', min: 1, step: 1 },
  { name: 'body_type', label: 'Body type' },
  { name: 'image_url', label: 'Image URL', placeholder: 'HTTPS image URL' },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'additional_specifications', label: 'Additional specifications (JSON)', type: 'textarea', placeholder: '{"Drivetrain":"Front-wheel drive"}' },
  { name: 'status', label: 'Catalog status', type: 'select', required: true, options: ['Active', 'Inactive'], defaultValue: 'Active' },
  { name: 'demoStatus', label: 'Development/demo record', type: 'select', required: true, options: ['No', 'Yes'], defaultValue: 'No' },
]

function formRecord(car) {
  if (!car) return null
  return {
    ...car,
    status: car.is_active ? 'Active' : 'Inactive',
    demoStatus: car.is_demo ? 'Yes' : 'No',
    additional_specifications: JSON.stringify(car.additional_specifications || {}, null, 2),
  }
}

function nullableNumber(value) {
  return value === '' || value === null || value === undefined ? null : Number(value)
}

function formatCarPrice(car) {
  const minimum = car.price_min ?? car.price
  const maximum = car.price_max ?? car.price
  if (minimum == null) return 'Not available'
  if (maximum == null) return `From ${formatAdminPrice(minimum)}`
  if (Number(minimum) !== Number(maximum)) return `${formatAdminPrice(minimum)} – ${formatAdminPrice(maximum)}`
  return formatAdminPrice(minimum)
}

export default function AdminCarsPage() {
  const { cars, updateCollection } = useAdminData()
  const [editingCar, setEditingCar] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [deactivatingCar, setDeactivatingCar] = useState(null)
  const [formError, setFormError] = useState('')
  const filters = [{
    key: 'fuel_type',
    label: 'Fuel',
    plural: 'types',
    options: [...new Set(cars.map((car) => car.fuel_type).filter(Boolean))].sort(),
  }]
  const list = useAdminList(cars, {
    search: (car) => `${car.brand} ${car.model} ${car.variant || ''} ${car.manufacturing_year || ''}`,
    filters,
  })

  async function saveCar(values) {
    let specifications
    try {
      specifications = JSON.parse(values.additional_specifications || '{}')
      if (!specifications || Array.isArray(specifications) || typeof specifications !== 'object') {
        throw new Error('Additional specifications must be a JSON object.')
      }
    } catch {
      setFormError('Additional specifications must be a valid JSON object, for example {"Drivetrain":"Front-wheel drive"}.')
      return
    }

    if ((values.fuel_efficiency || values.fuel_efficiency_min || values.fuel_efficiency_max) && !values.fuel_efficiency_unit) {
      setFormError('Choose a unit when entering fuel efficiency.')
      return
    }

    const record = {
      ...values,
      manufacturing_year: nullableNumber(values.manufacturing_year),
      price: nullableNumber(values.price),
      price_min: nullableNumber(values.price_min),
      price_max: nullableNumber(values.price_max),
      engine_capacity_cc: nullableNumber(values.engine_capacity_cc),
      engine_capacity_min_cc: nullableNumber(values.engine_capacity_min_cc),
      engine_capacity_max_cc: nullableNumber(values.engine_capacity_max_cc),
      fuel_efficiency: nullableNumber(values.fuel_efficiency),
      fuel_efficiency_min: nullableNumber(values.fuel_efficiency_min),
      fuel_efficiency_max: nullableNumber(values.fuel_efficiency_max),
      seating_capacity: nullableNumber(values.seating_capacity),
      transmission: values.transmission === 'Not provided' ? '' : values.transmission,
      additional_specifications: Object.fromEntries(
        Object.entries(specifications).map(([key, value]) => [key, String(value)]),
      ),
      is_active: values.status === 'Active',
      is_demo: values.demoStatus === 'Yes',
    }
    const success = await updateCollection('cars', (current) => editingCar
      ? current.map((car) => car.id === editingCar.id ? { ...car, ...record } : car)
      : [{ ...record, id: `draft-${Date.now()}` }, ...current])

    if (success) {
      setFormError('')
      setShowForm(false)
      setEditingCar(null)
    } else {
      setFormError('The car record could not be saved. Check the API response and try again.')
    }
  }

  async function deactivateCar() {
    const success = await updateCollection('cars', (current) => current.filter((car) => car.id !== deactivatingCar.id))
    if (!success) setFormError('The car record could not be deactivated.')
    setDeactivatingCar(null)
  }

  return (
    <div className="admin-page">
      <AdminPageIntro
        title="Car comparison data"
        description="Maintain database-backed vehicle specifications. Development records are clearly identified and should not be treated as manufacturer data."
        onAdd={() => { setEditingCar(null); setFormError(''); setShowForm(true) }}
        addLabel="Add car"
      />
      {formError && <FormFeedback type="error">{formError}</FormFeedback>}
      <AdminListingControls
        query={list.query}
        onQueryChange={list.updateQuery}
        searchPlaceholder="Search brand, model or year"
        filters={filters}
        values={list.filterValues}
        onFilterChange={list.updateFilter}
        onClear={list.clearFilters}
      />
      <section className="admin-panel admin-list-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Cars <span className="admin-count">{list.filteredRows.length}</span></h3>
            <p>These records power the public comparison page.</p>
          </div>
        </div>
        <AdminDataTable rows={list.pageRows} columns={[
          { key: 'vehicle', label: 'Vehicle', render: (car) => <div><strong>{car.brand} {car.model}{car.variant ? ` ${car.variant}` : ''}</strong><small className="admin-table-secondary">{car.manufacturing_year || 'Year not provided'}</small></div> },
          { key: 'price', label: 'Price', render: (car) => <div>{formatCarPrice(car)}<small className="admin-table-secondary">{car.price_basis === 'ex_factory' ? 'Ex-factory' : car.price_basis === 'used_market_asking' ? 'Used-market asking price' : ''}</small></div> },
          { key: 'fuel_type', label: 'Fuel' },
          { key: 'transmission', label: 'Transmission', render: (car) => car.transmission || 'Not provided' },
          { key: 'demoStatus', label: 'Record type', render: (car) => <AdminStatusBadge status={car.is_demo ? 'Demo' : 'Catalog'} /> },
          { key: 'status', label: 'Status', render: (car) => <AdminStatusBadge status={car.status} /> },
          { key: 'actions', label: 'Actions', render: (car) => <div className="admin-row-actions">
            <button type="button" className="admin-row-action" onClick={() => { setEditingCar(car); setFormError(''); setShowForm(true) }}><Pencil size={15} />Edit</button>
            {car.is_active && <button type="button" className="admin-row-action action-danger" onClick={() => setDeactivatingCar(car)}><Trash2 size={15} />Deactivate</button>}
          </div> },
        ]} emptyTitle="No car records match these filters" />
        <AdminPagination page={list.page} pageCount={list.pageCount} total={list.filteredRows.length} pageSize={list.pageSize} onPageChange={list.setPage} />
      </section>
      {showForm && <AdminRecordDialog
        title={editingCar ? 'Edit car specifications' : 'Add car specifications'}
        fields={fields}
        record={formRecord(editingCar)}
        submitLabel={editingCar ? 'Save car' : 'Add car'}
        onSave={saveCar}
        onClose={() => { setShowForm(false); setEditingCar(null); setFormError('') }}
        wide
      />}
      {deactivatingCar && <AdminConfirmDialog
        title="Deactivate car record?"
        description={`${deactivatingCar.brand} ${deactivatingCar.model} will no longer appear in public searches or comparisons. The record remains in the database.`}
        confirmLabel="Deactivate car"
        destructive
        onCancel={() => setDeactivatingCar(null)}
        onConfirm={deactivateCar}
      />}
    </div>
  )
}
