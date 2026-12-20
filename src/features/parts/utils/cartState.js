import { products } from '../../../data/products'

function createProductsById(productList) {
  return new Map(productList.map((product) => [product.id, product]))
}

export function normalizeCartItems(items, productList = products) {
  if (!Array.isArray(items)) return []
  const productsById = createProductsById(productList)
  const quantities = new Map()
  items.forEach((item) => {
    const product = productsById.get(item?.productId)
    const quantity = Number(item?.quantity)
    if (!product || !Number.isInteger(quantity) || quantity < 1 || product.stock < 1) return
    quantities.set(product.id, Math.min(product.stock, (quantities.get(product.id) || 0) + quantity))
  })
  return [...quantities].map(([productId, quantity]) => ({ productId, quantity }))
}

export function addCartItem(items, productId, quantity = 1, productList = products) {
  const productsById = createProductsById(productList)
  const product = productsById.get(productId)
  if (!product || product.stock < 1) return { items, ok: false, message: 'This item is currently out of stock.' }
  if (!Number.isInteger(quantity) || quantity < 1) return { items, ok: false, message: 'Choose a valid quantity.' }

  const existing = items.find((item) => item.productId === productId)
  const currentQuantity = existing?.quantity || 0
  if (currentQuantity + quantity > product.stock) {
    return { items, ok: false, message: `Only ${product.stock} are available in this sample listing.` }
  }

  const nextItems = existing
    ? items.map((item) => item.productId === productId ? { ...item, quantity: currentQuantity + quantity } : item)
    : [...items, { productId, quantity }]
  return { items: nextItems, ok: true, message: `${product.name} added to your demo cart.` }
}

export function setCartItemQuantity(items, productId, quantity, productList = products) {
  const productsById = createProductsById(productList)
  const product = productsById.get(productId)
  if (!product) return items
  if (product.stock < 1) return items.filter((item) => item.productId !== productId)
  if (!Number.isInteger(quantity)) return items
  const nextQuantity = Math.max(1, Math.min(quantity, product.stock))
  return items.map((item) => item.productId === productId ? { ...item, quantity: nextQuantity } : item)
}

export function removeCartItem(items, productId) {
  return items.filter((item) => item.productId !== productId)
}

export function calculateCart(items, productList = products) {
  const productsById = createProductsById(productList)
  const detailedItems = items.flatMap((item) => {
    const product = productsById.get(item.productId)
    return product ? [{ ...item, product }] : []
  })
  return {
    items: detailedItems,
    itemCount: detailedItems.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: detailedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  }
}
