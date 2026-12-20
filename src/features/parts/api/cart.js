import { apiRequest } from '../../../api/client'

function cart(payload) {
  return payload?.data || { items: [], subtotal: '0.00', currency: 'PKR' }
}

export async function getCart() {
  return cart(await apiRequest('/cart'))
}

export async function addCartItem(productId, quantity) {
  return cart(await apiRequest('/cart/items', { method: 'POST', body: { product_id: productId, quantity } }))
}

export async function mergeCartItems(items) {
  return cart(await apiRequest('/cart/merge', { method: 'POST', body: { items } }))
}

export async function updateCartItem(productId, quantity) {
  return cart(await apiRequest(`/cart/items/${encodeURIComponent(productId)}`, { method: 'PATCH', body: { quantity } }))
}

export async function removeCartItem(productId) {
  return cart(await apiRequest(`/cart/items/${encodeURIComponent(productId)}`, { method: 'DELETE' }))
}

export async function clearCart() {
  return cart(await apiRequest('/cart', { method: 'DELETE' }))
}
