import { useState } from 'react'
import { ArrowRight, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../../../context/CartContext'
import { formatPrice } from './formatPrice'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [adding, setAdding] = useState(false)
  const inStock = product.stock > 0

  async function handleAdd() {
    setAdding(true)
    const result = await addItem(product.id)
    setMessage(result.message)
    setMessageType(result.ok ? 'success' : 'error')
    setAdding(false)
  }

  return (
    <article className="store-product-card">
      <Link className="store-product-image" to={`/parts/${product.id}`} aria-label={`View ${product.name} details`}>
        {product.image
          ? <img src={product.image} alt={`${product.name} sample product`} loading="lazy" />
          : <span className="sample-image-placeholder">No sample image available</span>}
        {product.is_demo && <span className="store-sample-tag">Demo listing</span>}
        {product.featured && <span className="store-featured-tag">Featured</span>}
      </Link>
      <div className="store-product-copy">
        <div className="store-product-meta">
          <span>{product.category}</span>
          <span className={`stock-label${inStock ? '' : ' stock-label-out'}`}>
            {inStock ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>
        <h3><Link to={`/parts/${product.id}`}>{product.name}</Link></h3>
        <p className="store-product-brand">{product.brand}</p>
        <strong className="store-product-price">{formatPrice(product.price)}</strong>
        <div className="store-product-actions">
          <button className="button button-primary store-cart-button" type="button" disabled={!inStock || adding} onClick={handleAdd}>
            <ShoppingCart size={16} aria-hidden="true" /> {adding ? 'Adding…' : 'Add to Cart'}
          </button>
          <Link className="store-view-link" to={`/parts/${product.id}`}>
            <span>View details</span><ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {message && <p className={`store-action-message store-action-${messageType}`} role={messageType === 'error' ? 'alert' : 'status'}>{message}</p>}
      </div>
    </article>
  )
}
