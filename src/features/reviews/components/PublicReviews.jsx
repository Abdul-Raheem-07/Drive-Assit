import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'

export default function PublicReviews({ loadReviews, title = 'Customer reviews' }) {
  const [reviews, setReviews] = useState([])
  const [meta, setMeta] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    loadReviews()
      .then((payload) => {
        if (!active) return
        setReviews(Array.isArray(payload?.data) ? payload.data : [])
        setMeta(payload?.meta || {})
      })
      .catch((requestError) => { if (active) setError(requestError.message || 'Reviews could not be loaded.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [loadReviews])

  return (
    <section className="public-review-section">
      <div className="public-review-heading">
        <div><p className="eyebrow">Verified feedback</p><h2>{title}</h2></div>
        {meta.average_rating != null && <p className="public-review-average"><Star size={16} fill="currentColor" /> {meta.average_rating} <span>({meta.reviews_count} reviews)</span></p>}
      </div>
      {loading ? <PageLoader /> : error ? <FormFeedback type="error">{error}</FormFeedback> : reviews.length ? (
        <div className="public-review-list">
          {reviews.map((review) => (
            <article className="public-review-card" key={review.id}>
              <div><strong>{review.customer?.name || 'Customer'}</strong><span><Star size={13} fill="currentColor" /> {review.rating}/5</span></div>
              {review.title && <h3>{review.title}</h3>}
              <p>{review.body}</p>
              <time dateTime={review.created_at}>{review.created_at ? new Date(review.created_at).toLocaleDateString('en-PK') : ''}</time>
            </article>
          ))}
        </div>
      ) : <p className="public-review-empty">No approved reviews yet.</p>}
    </section>
  )
}
