import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import { getProduct, listProducts } from '../api/catalog'
import EmptyState from '../components/EmptyState'
import ProductDetails from '../components/ProductDetails'
import ProductGrid from '../components/ProductGrid'
import { getProductReviews } from '../../reviews/api/reviews'
import PublicReviews from '../../reviews/components/PublicReviews'
import ReviewSubmission from '../../reviews/components/ReviewSubmission'

export default function ProductPage() {
  const { productId } = useParams()
  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [relatedError, setRelatedError] = useState('')

  const loadReviews = useCallback(() => getProductReviews(productId), [productId])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setRelatedError('')
    setProduct(null)
    setRelatedProducts([])
    getProduct(productId)
      .then((record) => {
        if (!active) return
        const normalized = {
          ...record,
          price: Number(record.price),
          categoryId: record.category_id,
          image: record.image || record.image_url || '',
          featured: Boolean(record.featured),
        }
        setProduct(normalized)
        return listProducts({ category: record.category_id, per_page: 4 })
          .then((payload) => {
            if (active) setRelatedProducts(payload.filter((item) => item.id !== record.id).map((item) => ({
              ...item,
              price: Number(item.price),
              categoryId: item.category_id,
              image: item.image || item.image_url || '',
              featured: Boolean(item.featured),
            })))
          })
          .catch((requestError) => {
            if (active) setRelatedError(requestError.message || 'Related products could not be loaded.')
          })
      })
      .catch((requestError) => {
        if (active) {
          setProduct(null)
          setError(requestError.message)
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [productId])

  if (loading) return <PageLoader />

  if (!product) {
    return (
      <Container className="store-page">
        {error && <FormFeedback type="error">{error}</FormFeedback>}
        <EmptyState
          title="Part not found"
          description={error ? 'The product could not be loaded from the backend.' : 'This product is not currently available.'}
          action={<Link className="button button-primary" to="/parts">Browse sample parts</Link>}
        />
      </Container>
    )
  }

  return (
    <Container className="store-page">
      <nav className="store-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/parts">Parts store</Link><span aria-hidden="true">/</span><span>{product.name}</span>
      </nav>
      <ProductDetails product={product} />
      <section className="product-review-panel">
        <div className="product-review-submission">
          <h2>Write a review</h2>
          <p>Product reviews are available to customers after a delivered order and are moderated before publication.</p>
          <ReviewSubmission productId={product.id} />
        </div>
        <PublicReviews loadReviews={loadReviews} title="Product reviews" />
      </section>
      {relatedProducts.length > 0 && (
        <section className="related-products">
          <div className="store-section-heading">
            <div><p className="eyebrow">Keep exploring</p><h2>Related sample parts</h2></div>
            <Link className="text-link" to="/parts">Browse all parts</Link>
          </div>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
      {relatedError && <FormFeedback type="info">{relatedError}</FormFeedback>}
    </Container>
  )
}
