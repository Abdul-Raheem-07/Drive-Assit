import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  addCartItem,
  calculateCart,
  normalizeCartItems,
  removeCartItem,
  setCartItemQuantity,
} from '../features/parts/utils/cartState'
import { useAdminData } from '../features/admin/context/AdminDataContext'

const CartContext = createContext(null)
const STORAGE_KEY = 'drive-assist-cart-v1'

function readStoredCart(products) {
  if (typeof window === 'undefined') return []
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    return normalizeCartItems(stored, products)
  } catch (error) {
    console.warn('Drive Assist could not restore the saved demo cart.', error)
    return []
  }
}

export function CartProvider({ children }) {
  const { products } = useAdminData()
  const [items, setItems] = useState(() => readStoredCart(products))

  useEffect(() => {
    setItems((current) => normalizeCartItems(current, products))
  }, [products])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch (error) {
      console.warn('Drive Assist could not persist the demo cart in this browser.', error)
    }
  }, [items])

  const value = useMemo(() => {
    const totals = calculateCart(items, products)

    return {
      ...totals,
      addItem(productId, quantity = 1) {
        const result = addCartItem(items, productId, quantity, products)
        if (result.ok) setItems((current) => addCartItem(current, productId, quantity, products).items)
        return result
      },
      setQuantity(productId, quantity) {
        setItems((current) => setCartItemQuantity(current, productId, quantity, products))
      },
      removeItem(productId) {
        setItems((current) => removeCartItem(current, productId))
      },
      clearCart() {
        setItems([])
      },
    }
  }, [items, products])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within a CartProvider.')
  return context
}
