import { Link, useParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import { useAdminData } from '../../admin/context/AdminDataContext'
import EmptyState from '../components/EmptyState'
import ProductDetails from '../components/ProductDetails'
import ProductGrid from '../components/ProductGrid'

export default function ProductPage() {
  const { productId } = useParams()
  const { products } = useAdminData()
  const product = products.find((item) => item.id === productId)

  if (!product) {
    return (
      <Container className="store-page">
        <EmptyState
          title="Part not found"
          description="This product is not in the current demonstration catalog."
          action={<Link className="button button-primary" to="/parts">Browse sample parts</Link>}
        />
      </Container>
    )
  }

  const relatedProducts = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 3)

  return (
    <Container className="store-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/parts">Parts store</Link><span aria-hidden="true">/</span><span>{product.name}</span>
      </nav>
      <ProductDetails product={product} />
      {relatedProducts.length > 0 && (
        <section className="related-products">
          <div className="store-section-heading">
            <div><p className="eyebrow">Keep exploring</p><h2>Related sample parts</h2></div>
            <Link className="text-link" to="/parts">Browse all parts</Link>
          </div>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </Container>
  )
}
