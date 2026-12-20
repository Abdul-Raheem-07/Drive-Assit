import { Link } from 'react-router-dom'
import { useCart } from '../../../context/CartContext'
import QuantitySelector from './QuantitySelector'
import { formatPrice } from './formatPrice'

export default function CartItem({ item }) {
  const { setQuantity, removeItem } = useCart()
  const { product, quantity } = item

  return (
    <article className="cart-item">
      <Link className="cart-item-image" to={`/parts/${product.id}`}>
        <img src={product.image} alt={`${product.name} sample product`} />
      </Link>
      <div className="cart-item-info">
        <span className="card-kicker">{product.category}</span>
        <h2><Link to={`/parts/${product.id}`}>{product.name}</Link></h2>
        <p>{product.brand} · {formatPrice(product.price)} each</p>
        <button className="store-text-button cart-remove" type="button" onClick={() => removeItem(product.id)}>Remove</button>
      </div>
      <QuantitySelector
        value={quantity}
        max={product.stock}
        label={`${product.name} quantity`}
        onChange={(next) => setQuantity(product.id, next)}
      />
      <strong className="cart-item-total">{formatPrice(product.price * quantity)}</strong>
    </article>
  )
}
