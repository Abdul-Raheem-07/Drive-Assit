import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { useAdminData } from '../features/admin/context/AdminDataContext'
import {
  addCartItem as addGuestCartItem,
  calculateCart,
  removeCartItem as removeGuestCartItem,
  setCartItemQuantity,
} from '../features/parts/utils/cartState'
import {
  addCartItem as addServerCartItem,
  clearCart as clearServerCart,
  getCart,
  mergeCartItems,
  removeCartItem as removeServerCartItem,
  updateCartItem as updateServerCartItem,
} from '../features/parts/api/cart'
import { getProduct } from '../features/parts/api/catalog'

const CartContext = createContext(null)
const STORAGE_KEY = 'drive-assist-cart-v1'

function readGuestCart() {
  if (typeof window === 'undefined') return []
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(stored)) return []
    return stored.filter((item) => typeof item?.productId === 'string'
      && Number.isInteger(Number(item.quantity))
      && Number(item.quantity) > 0)
      .map((item) => ({ productId: item.productId, quantity: Number(item.quantity) }))
  } catch (error) {
    console.warn('Drive Assist could not restore the guest cart.', error)
    return []
  }
}

function normalizeProduct(product) {
  if (!product) return null
  return {
    ...product,
    price: Number(product.price || 0),
    image: product.image || product.image_url || '',
    category: typeof product.category === 'string' ? product.category : product.category?.name || '',
    featured: Boolean(product.featured ?? product.is_featured),
  }
}

function mapServerCart(cart) {
  const items = (cart?.items || []).flatMap((item) => {
    const product = normalizeProduct(item.product)
    return product ? [{ productId: item.product_id, quantity: item.quantity, product, available: item.available }] : []
  })
  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: Number(cart?.subtotal || 0),
    deliveryFee: Number(cart?.delivery_fee ?? 350),
    currency: cart?.currency || 'PKR',
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const { products } = useAdminData()
  const [guestItems, setGuestItems] = useState(readGuestCart)
  const [extraProducts, setExtraProducts] = useState({})
  const [serverCart, setServerCart] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const mergedUserId = useRef(null)
  const isCustomer = user?.role === 'customer'

  useEffect(() => {
    if (isCustomer) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(guestItems))
    } catch (storageError) {
      console.warn('Drive Assist could not persist the guest cart in this browser.', storageError)
      setError('Your guest cart could not be saved in this browser.')
    }
  }, [guestItems, isCustomer])

  useEffect(() => {
    if (!isCustomer || !user?.id || mergedUserId.current === user.id) {
      if (!isCustomer) {
        mergedUserId.current = null
        setServerCart(null)
      }
      return
    }
    let active = true
    mergedUserId.current = user.id
    setLoading(true)
    setError('')
    ;(async () => {
      try {
        const cart = guestItems.length
          ? await mergeCartItems(guestItems.map((item) => ({ product_id: item.productId, quantity: item.quantity })))
          : await getCart()
        if (!active) return
        setServerCart(cart)
        setGuestItems([])
        window.localStorage.removeItem(STORAGE_KEY)
      } catch (requestError) {
        if (!active) return
        mergedUserId.current = null
        setError(`Your saved cart could not be synchronized: ${requestError.message}`)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [guestItems, isCustomer, user?.id])

  useEffect(() => {
    if (isCustomer || !guestItems.length) return
    const known = new Set(products.map((product) => product.id))
    const missingIds = guestItems.map((item) => item.productId).filter((id) => !known.has(id) && !extraProducts[id])
    if (!missingIds.length) return
    let active = true
    Promise.all(missingIds.map((id) => getProduct(id)))
      .then((records) => {
        if (!active) return
        setExtraProducts((current) => Object.fromEntries([
          ...Object.entries(current),
          ...records.filter(Boolean).map((product) => [product.id, normalizeProduct(product)]),
        ]))
      })
      .catch((requestError) => {
        if (active) setError(`A saved cart item could not be loaded: ${requestError.message}`)
      })
    return () => { active = false }
  }, [extraProducts, guestItems, isCustomer, products])

  const guestProducts = useMemo(() => [
    ...products.map(normalizeProduct),
    ...Object.values(extraProducts),
  ], [extraProducts, products])
  const guestCart = useMemo(() => calculateCart(guestItems, guestProducts), [guestItems, guestProducts])
  const authenticatedCart = useMemo(() => mapServerCart(serverCart), [serverCart])
  const currentCart = isCustomer ? authenticatedCart : guestCart
  const cartValue = isCustomer ? currentCart : { ...currentCart, deliveryFee: 350 }

  const addItem = useCallback(async (productId, quantity = 1) => {
    setError('')
    if (isCustomer) {
      try {
        const cart = await addServerCartItem(productId, quantity)
        setServerCart(cart)
        return { ok: true, message: 'Item added to your account cart.' }
      } catch (requestError) {
        setError(requestError.message)
        return { ok: false, message: requestError.message }
      }
    }
    const result = addGuestCartItem(guestItems, productId, quantity, guestProducts)
    if (result.ok) setGuestItems(result.items)
    return result
  }, [guestItems, guestProducts, isCustomer])

  const setQuantity = useCallback(async (productId, quantity) => {
    setError('')
    if (isCustomer) {
      try {
        setServerCart(await updateServerCartItem(productId, quantity))
      } catch (requestError) {
        setError(requestError.message)
      }
      return
    }
    setGuestItems((current) => setCartItemQuantity(current, productId, quantity, guestProducts))
  }, [guestProducts, isCustomer])

  const removeItem = useCallback(async (productId) => {
    setError('')
    if (isCustomer) {
      try {
        setServerCart(await removeServerCartItem(productId))
      } catch (requestError) {
        setError(requestError.message)
      }
      return
    }
    setGuestItems((current) => removeGuestCartItem(current, productId))
  }, [isCustomer])

  const clearCart = useCallback(async () => {
    setError('')
    if (isCustomer) {
      try {
        setServerCart(await clearServerCart())
      } catch (requestError) {
        setError(requestError.message)
      }
      return
    }
    setGuestItems([])
  }, [isCustomer])

  const resetCartAfterCheckout = useCallback(() => {
    setError('')
    if (isCustomer) {
      setServerCart((current) => current ? { ...current, items: [], subtotal: '0.00' } : current)
      return
    }
    setGuestItems([])
  }, [isCustomer])

  const value = useMemo(() => ({
    ...cartValue,
    loading,
    error,
    isPersistent: isCustomer,
    addItem,
    setQuantity,
    removeItem,
    clearCart,
    resetCartAfterCheckout,
  }), [cartValue, loading, error, isCustomer, addItem, setQuantity, removeItem, clearCart, resetCartAfterCheckout])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within a CartProvider.')
  return context
}
