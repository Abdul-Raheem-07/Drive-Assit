import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../../../api/client'
import { useAuth } from '../../../context/AuthContext'
import { listProductCategories, listProducts } from '../../parts/api/catalog'
import { getAdminSnapshot, saveAdminSettings } from '../api/admin'

const AdminDataContext = createContext(null)

const emptyData = {
  users: [],
  providers: [],
  products: [],
  cars: [],
  categories: [],
  services: [],
  serviceCategories: [],
  orders: [],
  bookings: [],
  reviews: [],
  dashboard: {},
  settings: { name: '', email: '', notifications: { newUsers: true, newBookings: true, lowStock: false } },
}

const title = (value = '') => value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())

function mapProduct(product) {
  return {
    ...product,
    categoryId: product.category_id,
    category: product.category || '',
    price: Number(product.price),
    image: product.image || product.image_url || '',
    featured: Boolean(product.featured),
    createdAt: product.created_at,
    active: Boolean(product.is_active),
    status: product.is_active ? 'Active' : 'Inactive',
  }
}

function mapCar(car) {
  return {
    ...car,
    price: car.price == null ? null : Number(car.price),
    price_min: car.price_min == null ? null : Number(car.price_min),
    price_max: car.price_max == null ? null : Number(car.price_max),
    is_active: Boolean(car.is_active),
    is_demo: Boolean(car.is_demo),
    status: car.is_active ? 'Active' : 'Inactive',
    demoStatus: car.is_demo ? 'Yes' : 'No',
  }
}

function mapCategory(category) {
  return { ...category, status: category.is_active ? 'Active' : 'Inactive' }
}

function mapUser(user) {
  return {
    ...user,
    role: title(user.role),
    status: user.is_active ? 'Active' : 'Inactive',
    joinedAt: user.joined_at,
  }
}

function mapProvider(provider) {
  return {
    ...provider,
    category: provider.category || provider.service_category,
    location: provider.location || '',
    address: provider.address || '',
    image: provider.image || '',
    contactEmail: provider.contact_email || '',
    contactPhone: provider.contact_phone || '',
    approvalStatus: title(provider.approval_status),
    active: Boolean(provider.is_active),
    rating: provider.average_rating ?? '—',
    reviewCount: provider.reviews_count ?? 0,
    startingPrice: Number(provider.starting_price || 0),
    serviceIds: provider.service_ids || [],
    serviceCategories: (provider.service_categories || []).map((category) => category.name),
  }
}

function mapService(service) {
  return {
    ...service,
    category_id: service.category_id,
    categoryId: service.category_id,
    category: service.category || '',
    startingPrice: Number(service.base_price ?? service.starting_price ?? 0),
    duration: service.duration || service.duration_label || `${service.duration_minutes} minutes`,
    image: service.image_url || '',
    status: service.is_active ? 'Available' : 'Unavailable',
  }
}

function mapOrder(order) {
  const status = title(order.status)
  return {
    ...order,
    date: order.date,
    adminStatus: status,
    status,
    deliveryCharge: Number(order.delivery_fee ?? order.deliveryCharge ?? 0),
    total: Number(order.total || 0),
    paymentMethod: order.paymentMethod,
    delivery: order.delivery,
    items: (order.items || []).map((item) => ({
      ...item,
      productId: item.product_id || item.productId,
      productName: item.product_name || item.productName,
      productBrand: item.brand,
      productImage: item.image,
      unitPrice: Number(item.unit_price ?? item.unitPrice ?? 0),
    })),
  }
}

function mapBooking(booking) {
  const status = title(booking.status)
  return {
    ...booking,
    id: booking.reference,
    serviceId: booking.service_id,
    providerId: booking.provider_id,
    customerName: booking.customer?.name || '',
    customerEmail: booking.customer?.email || '',
    timeSlot: booking.time,
    vehicleMake: booking.vehicle_make,
    vehicleModel: booking.vehicle_model,
    registration: booking.vehicle_registration || '',
    address: booking.address,
    price: Number(booking.price || 0),
    adminStatus: status,
    status,
  }
}

function mapReview(review) {
  const target = review.product?.name
    || [review.service?.name, review.provider?.name].filter(Boolean).join(' · ')
    || review.provider?.name
    || '—'
  return {
    ...review,
    customer: review.customer?.name || 'Customer',
    target,
    comment: review.body,
    date: review.created_at,
    visible: review.status === 'approved',
    status: title(review.status),
  }
}

function mapSnapshot(snapshot) {
  return {
    users: snapshot.users.map(mapUser),
    providers: snapshot.providers.map(mapProvider),
    products: snapshot.products.map(mapProduct),
    cars: snapshot.cars.map(mapCar),
    categories: snapshot.categories.map(mapCategory),
    services: snapshot.services.map(mapService),
    serviceCategories: snapshot.serviceCategories,
    orders: snapshot.orders.map(mapOrder),
    bookings: snapshot.bookings.map(mapBooking),
    reviews: snapshot.reviews.map(mapReview),
    dashboard: snapshot.dashboard,
    settings: {
      ...snapshot.settings,
      notifications: {
        newUsers: true,
        newBookings: true,
        lowStock: false,
        ...(snapshot.settings.notifications || {}),
      },
    },
  }
}

function categoryIdFor(product, categories) {
  return product.categoryId || categories.find((category) => category.name === product.category)?.id
}

function productPayload(product, categories) {
  return {
    name: product.name,
    brand: product.brand || null,
    category_id: categoryIdFor(product, categories),
    sku: product.sku || null,
    description: product.description,
    price: Number(product.price),
    stock: Math.floor(Number(product.stock)),
    image_url: product.image || product.image_url || null,
    specifications: product.specifications || {},
    is_featured: Boolean(product.featured),
    is_active: product.status ? product.status !== 'Inactive' : product.active !== false,
  }
}

function nullableNumber(value) {
  return value === '' || value === null || value === undefined ? null : Number(value)
}

function carPayload(car) {
  return {
    brand: car.brand,
    model: car.model,
    variant: car.variant || null,
    manufacturing_year: nullableNumber(car.manufacturing_year),
    assembly_status: car.assembly_status || 'unknown',
    price: nullableNumber(car.price),
    price_min: nullableNumber(car.price_min),
    price_max: nullableNumber(car.price_max),
    price_basis: car.price_basis || null,
    price_source_name: car.price_source_name || null,
    price_source_url: car.price_source_url || null,
    price_source_updated_at: car.price_source_updated_at || null,
    price_checked_at: car.price_checked_at || null,
    spec_source_name: car.spec_source_name || null,
    spec_source_url: car.spec_source_url || null,
    spec_source_updated_at: car.spec_source_updated_at || null,
    spec_checked_at: car.spec_checked_at || null,
    fuel_type: car.fuel_type,
    engine_capacity_cc: nullableNumber(car.engine_capacity_cc),
    engine_capacity_min_cc: nullableNumber(car.engine_capacity_min_cc),
    engine_capacity_max_cc: nullableNumber(car.engine_capacity_max_cc),
    transmission: car.transmission || null,
    fuel_efficiency: nullableNumber(car.fuel_efficiency),
    fuel_efficiency_min: nullableNumber(car.fuel_efficiency_min),
    fuel_efficiency_max: nullableNumber(car.fuel_efficiency_max),
    fuel_efficiency_unit: car.fuel_efficiency_unit || null,
    seating_capacity: nullableNumber(car.seating_capacity),
    body_type: car.body_type || null,
    description: car.description || null,
    image_url: car.image_url || null,
    additional_specifications: car.additional_specifications || {},
    is_active: car.status ? car.status === 'Active' : car.is_active !== false,
    is_demo: car.demoStatus ? car.demoStatus === 'Yes' : Boolean(car.is_demo),
  }
}

function categoryPayload(category) {
  return {
    name: category.name,
    description: category.description || null,
    is_active: category.status !== 'Inactive',
  }
}

function servicePayload(service) {
  const durationMinutes = Number(service.duration_minutes || String(service.duration).match(/\d+/)?.[0] || 60)
  return {
    service_category_id: service.categoryId || service.category_id,
    name: service.name,
    description: service.description,
    image_url: service.image || service.image_url || null,
    base_price: Number(service.startingPrice),
    duration_minutes: durationMinutes,
    duration_label: service.duration,
    features: service.features || [],
    is_active: service.status !== 'Unavailable',
  }
}

function apiStatus(status) {
  return String(status || '').toLowerCase().replaceAll(' ', '_')
}

async function syncCollection(name, previous, next, categories) {
  const previousById = new Map(previous.map((record) => [String(record.id), record]))
  const nextById = new Map(next.map((record) => [String(record.id), record]))

  if (name === 'products' || name === 'categories' || name === 'services' || name === 'cars') {
    const path = name === 'products' ? '/admin/products'
      : name === 'categories' ? '/admin/categories'
        : name === 'services' ? '/admin/services' : '/admin/cars'
    const payload = (record) => name === 'products' ? productPayload(record, categories)
      : name === 'categories' ? categoryPayload(record)
        : name === 'services' ? servicePayload(record) : carPayload(record)
    for (const [id, record] of nextById) {
      const old = previousById.get(id)
      if (!old) {
        await apiRequest(path, { method: 'POST', body: payload(record) })
      } else if (JSON.stringify(payload(old)) !== JSON.stringify(payload(record))) {
        await apiRequest(`${path}/${encodeURIComponent(id)}`, { method: 'PUT', body: payload(record) })
      }
    }
    for (const id of previousById.keys()) {
      if (!nextById.has(id)) await apiRequest(`${path}/${encodeURIComponent(id)}`, { method: 'DELETE' })
    }
    return
  }

  if (name === 'providers') {
    for (const [id, provider] of nextById) {
      const old = previousById.get(id)
      if (old && (old.approvalStatus !== provider.approvalStatus || old.active !== provider.active)) {
        const status = provider.approvalStatus === 'Suspended' || !provider.active
          ? 'suspended'
          : apiStatus(provider.approvalStatus)
        await apiRequest(`/admin/providers/${encodeURIComponent(id)}/approval`, {
          method: 'PATCH',
          body: { status },
        })
      }
    }
    return
  }

  if (name === 'users') {
    for (const [id, user] of nextById) {
      const old = previousById.get(id)
      if (old && JSON.stringify([old.name, old.email, old.phone, old.status]) !== JSON.stringify([user.name, user.email, user.phone, user.status])) {
        await apiRequest(`/admin/users/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: {
            name: user.name,
            email: user.email,
            ...(user.phone ? { phone: user.phone } : {}),
            is_active: user.status !== 'Inactive',
          },
        })
      }
    }
    return
  }

  if (name === 'orders') {
    for (const [id, order] of nextById) {
      const old = previousById.get(id)
      const status = apiStatus(order.adminStatus || order.status)
      if (old && apiStatus(old.adminStatus || old.status) !== status) {
        await apiRequest(`/admin/orders/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } })
      }
    }
    return
  }

  if (name === 'bookings') {
    for (const [id, booking] of nextById) {
      const old = previousById.get(id)
      const status = apiStatus(booking.adminStatus || booking.status)
      if (old && apiStatus(old.adminStatus || old.status) !== status) {
        await apiRequest(`/admin/bookings/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: { status, cancellation_reason: 'Cancelled by administrator.' },
        })
      }
    }
    return
  }

  if (name === 'reviews') {
    for (const [id, review] of nextById) {
      const old = previousById.get(id)
      if (old && old.visible !== review.visible) {
        await apiRequest(`/admin/reviews/${encodeURIComponent(id)}/status`, {
          method: 'PATCH',
          body: { status: review.visible ? 'approved' : 'hidden' },
        })
      }
    }
    for (const id of previousById.keys()) {
      if (!nextById.has(id)) await apiRequest(`/admin/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' })
    }
  }
}

export function AdminDataProvider({ children }) {
  const { user, isAuthLoading, refreshUser } = useAuth()
  const [data, setData] = useState(emptyData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      if (user?.role === 'admin') {
        const snapshot = await getAdminSnapshot()
        setData(mapSnapshot(snapshot))
      } else {
        const [products, categories] = await Promise.all([
          listProducts({ per_page: 50 }),
          listProductCategories(),
        ])
        setData({
          ...emptyData,
          products: products.map(mapProduct),
          categories: categories.map(mapCategory),
        })
      }
    } catch (requestError) {
      setData(emptyData)
      setError(requestError.message || 'Drive Assist data could not be loaded from the backend.')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!isAuthLoading) reload()
  }, [isAuthLoading, reload])

  const updateCollection = useCallback(async (name, updater) => {
    const previous = data[name] || []
    const next = updater(previous)
    try {
      await syncCollection(name, previous, next, data.categories)
      await reload()
      return true
    } catch (requestError) {
      setError(requestError.message || `The ${name} update could not be saved.`)
      return false
    }
  }, [data, reload])

  const saveSettings = useCallback(async (settings) => {
    try {
      const saved = await saveAdminSettings(settings)
      setData((current) => ({ ...current, settings: saved }))
      await refreshUser()
      setError('')
      return true
    } catch (requestError) {
      setError(requestError.message || 'Admin settings could not be saved.')
      return false
    }
  }, [refreshUser])

  const value = useMemo(() => ({
    ...data,
    loading,
    error,
    reload,
    updateCollection,
    saveSettings,
  }), [data, loading, error, reload, updateCollection, saveSettings])

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
}

export function useAdminData() {
  const context = useContext(AdminDataContext)
  if (!context) throw new Error('useAdminData must be used within an AdminDataProvider.')
  return context
}
