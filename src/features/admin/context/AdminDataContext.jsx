import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { productCategories } from '../../../data/categories'
import { products } from '../../../data/products'
import { providers } from '../../../data/providers'
import { sampleAdminReviews } from '../../../data/sampleAdminReviews'
import { sampleOrders } from '../../../data/sampleOrders'
import { services } from '../../../data/services'
import { sampleAdminUsers } from '../../../data/sampleAdminUsers'

const AdminDataContext = createContext(null)
const STORAGE_KEY = 'drive-assist-admin-demo-v1'

function createSeedData() {
  return {
    users: sampleAdminUsers,
    providers: providers.map((provider, index) => ({
      ...provider,
      approvalStatus: ['Approved', 'Pending', 'Rejected', 'Approved', 'Pending', 'Approved', 'Suspended'][index],
      active: index !== 6,
    })),
    products: products.map((product) => ({ ...product, active: true })),
    categories: productCategories.map((name, index) => ({
      id: `category-${index + 1}`,
      name,
      description: `Sample category for ${name.toLowerCase()} listings.`,
      status: 'Active',
    })),
    services: services.map((service) => ({ ...service, status: 'Available' })),
    orders: sampleOrders.map((order) => {
      const items = order.items.map((item) => {
        const product = products.find((entry) => entry.id === item.productId)
        return {
          ...item,
          unitPrice: product?.price ?? 0,
          productName: product?.name || 'Removed sample product',
          productBrand: product?.brand || '',
          productImage: product?.image || '',
        }
      })
      return {
        ...order,
        items,
        adminStatus: order.status === 'In transit' ? 'Shipped' : order.status,
        total: items.reduce((sum, item) => sum + item.unitPrice * item.quantity, order.deliveryCharge),
      }
    }),
    reviews: sampleAdminReviews,
    settings: {
      name: 'Drive Assist Admin',
      email: 'admin@driveassist.example',
      notifications: { newUsers: true, newBookings: true, lowStock: false },
    },
  }
}

function loadSavedData() {
  const seed = createSeedData()
  if (typeof window === 'undefined') return seed

  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null')
    if (!saved || typeof saved !== 'object') return seed
    const restoredCollections = Object.fromEntries(Object.keys(seed)
      .filter((key) => Array.isArray(seed[key]) && Array.isArray(saved[key]) && !['users', 'orders'].includes(key))
      .map((key) => [key, saved[key]]))
    if (Array.isArray(restoredCollections.products)) {
      restoredCollections.products = restoredCollections.products.map((product) => {
        if (!product.image?.includes('photo-1635784063384-44b367c70b6d')) return product
        const seedProduct = seed.products.find((item) => item.id === product.id)
        return seedProduct ? { ...product, image: seedProduct.image } : product
      })
    }
    for (const key of ['users', 'orders']) {
      if (Array.isArray(saved[key])) {
        const savedById = new Map(saved[key].map((record) => [record.id, record]))
        restoredCollections[key] = seed[key].map((record) => {
          const restored = { ...record, ...savedById.get(record.id) }
          if (key === 'orders' && restored.adminStatus) {
            restored.status = restored.adminStatus === 'Shipped' ? 'In transit' : restored.adminStatus
          }
          return restored
        })
      }
    }
    return {
      ...seed,
      ...restoredCollections,
      settings: { ...seed.settings, notifications: { ...seed.settings.notifications, ...saved.settings?.notifications } },
    }
  } catch (error) {
    console.warn('Drive Assist could not restore admin demo data.', error)
    return seed
  }
}

export function AdminDataProvider({ children }) {
  const [data, setData] = useState(loadSavedData)

  useEffect(() => {
    try {
      const { users, orders, settings, ...otherData } = data
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...otherData,
        users: users.map(({ id, role, status }) => ({ id, role, status })),
        orders: orders.map(({ id, adminStatus }) => ({ id, adminStatus })),
        settings: { notifications: settings.notifications },
      }))
    } catch (error) {
      console.warn('Drive Assist could not persist admin demo data in this browser.', error)
    }
  }, [data])

  const value = useMemo(() => ({
    ...data,
    updateCollection(name, updater) {
      setData((current) => ({ ...current, [name]: updater(current[name]) }))
    },
    saveSettings(settings) {
      setData((current) => ({ ...current, settings }))
    },
    resetDemoData() {
      setData(createSeedData())
    },
  }), [data])

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
}

export function useAdminData() {
  const context = useContext(AdminDataContext)
  if (!context) throw new Error('useAdminData must be used within an AdminDataProvider.')
  return context
}
