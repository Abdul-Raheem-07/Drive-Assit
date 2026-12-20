import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../features/parts/components/formatPrice'

export default function ProductCard({ product }) {
  return (
    <article className="product-card">
      <Link className="product-image-wrap" to={`/parts/${product.id}`} aria-label={`View ${product.name}`}>
        {product.image
          ? <img className="product-image" src={product.image} alt={`${product.name} sample product`} loading="lazy" />
          : <span className="sample-image-placeholder">No sample image available</span>}
        <span className="image-placeholder-label">Sample listing</span>
      </Link>
      <div className="product-card-body">
        <span className="card-kicker">{product.category} · {product.brand}</span>
        <h3><Link to={`/parts/${product.id}`}>{product.name}</Link></h3>
        <p className="placeholder-price">{formatPrice(product.price)} · Sample price</p>
        <Link className="card-action" to={`/parts/${product.id}`}>View details <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </article>
  )
}