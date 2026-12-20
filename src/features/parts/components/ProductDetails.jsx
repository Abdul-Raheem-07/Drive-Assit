import { useState } from 'react'
import { Check, ShoppingCart } from 'lucide-react'
import { useCart } from '../../../context/CartContext'
import QuantitySelector from './QuantitySelector'
import { formatPrice } from './formatPrice'

export default function ProductDetails({ product }) {
  const { addItem } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [adding, setAdding] = useState(false)
  const inStock = product.stock > 0
  const gallery = product.image ? [
    product.image,
    `${product.image}&crop=entropy`,
    `${product.image}&crop=edges`,
  ] : []

  async function handleAdd() {
    setAdding(true)
    const result = await addItem(product.id, quantity)
    setMessage(result.message)
    setMessageType(result.ok ? 'success' : 'error')
    setAdding(false)
  }

  return (
    <div className="product-detail-layout">
      <div className="product-detail-gallery">
        <div className="product-detail-image">
          {gallery.length
            ? <>
                <img src={gallery[activeImage]} alt={`${product.name} sample product image ${activeImage + 1}`} />
                {product.is_demo && <span className="store-sample-tag">Demo image {activeImage + 1} of {gallery.length}</span>}
              </>
            : <span className="sample-image-placeholder">No sample image available</span>}
        </div>
        {gallery.length > 0 && <div className="product-gallery-thumbnails" aria-label="Sample product image views">
          {gallery.map((image, index) => (
            <button
              className={`product-gallery-thumbnail${activeImage === index ? ' product-gallery-thumbnail-active' : ''}`}
              key={image}
              type="button"
              aria-label={`Show sample image ${index + 1}`}
              aria-pressed={activeImage === index}
              onClick={() => setActiveImage(index)}
            >
              <img src={image} alt="" />
            </button>
          ))}
        </div>}
        {product.is_demo && <p className="product-image-caption">Illustrative demo image · fitment information may vary.</p>}
      </div>

      <div className="product-detail-copy">
        <p className="eyebrow">{product.category}</p>
        <p className="product-detail-brand">{product.brand}{product.is_demo ? ' · Demo brand' : ''}</p>
        <h1>{product.name}</h1>
        <strong className="product-detail-price">{formatPrice(product.price)}</strong>
        <p className="product-detail-description">{product.description}</p>
        <div className={`product-stock-note${inStock ? '' : ' product-stock-unavailable'}`}>
          <span className="stock-indicator" />
          {inStock ? `${product.stock} available` : 'Currently out of stock'}
        </div>
        {inStock && (
          <div className="product-purchase-row">
            <QuantitySelector value={quantity} onChange={setQuantity} max={product.stock} label={`${product.name} quantity`} />
            <button className="button button-primary" type="button" disabled={adding} onClick={handleAdd}>
              <ShoppingCart size={17} aria-hidden="true" /> {adding ? 'Adding…' : 'Add to Cart'}
            </button>
          </div>
        )}
        {message && <p className={`store-action-message store-action-${messageType}`} role={messageType === 'error' ? 'alert' : 'status'}>{message}</p>}
        {product.is_demo && <p className="product-demo-note"><Check size={15} aria-hidden="true" /> Demo catalogue listing; no real offer is implied.</p>}

        <section className="product-specifications">
          <h2>Specifications</h2>
          <dl>
            {Object.entries(product.specifications).map(([label, value]) => (
              <div key={label}><dt>{label.replace(/([A-Z])/g, ' $1').trim()}</dt><dd>{value}</dd></div>
            ))}
            {product.sku && <div><dt>SKU</dt><dd>{product.sku}</dd></div>}
          </dl>
        </section>
      </div>
    </div>
  )
}
