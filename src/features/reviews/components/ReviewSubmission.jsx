import { useState } from 'react'
import { Link } from 'react-router-dom'
import FormFeedback from '../../../components/auth/FormFeedback'
import { useAuth } from '../../../context/AuthContext'
import { createReview } from '../api/reviews'

export default function ReviewSubmission({ productId, bookingReference, disabled = false }) {
  const { user } = useAuth()
  const [rating, setRating] = useState('5')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)

  if (user?.role !== 'customer') {
    return <p className="review-signin-note"><Link to="/login">Sign in as a customer</Link> to submit a review.</p>
  }
  if (disabled) return <p className="review-signin-note">You can review this booking after it is completed.</p>

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await createReview({
        ...(productId ? { product_id: productId } : { booking_reference: bookingReference }),
        rating: Number(rating),
        title: title.trim() || undefined,
        body: body.trim(),
      })
      setSubmitted(true)
    } catch (requestError) {
      const fieldErrors = Object.values(requestError.errors || {}).flat()
      setError(fieldErrors[0] || requestError.message || 'The review could not be submitted.')
    } finally {
      setSaving(false)
    }
  }

  if (submitted) return <FormFeedback type="success">Review submitted. It will appear publicly after moderation.</FormFeedback>

  return (
    <form className="review-submission-form" onSubmit={submit}>
      <label className="admin-form-field"><span>Rating</span>
        <select value={rating} onChange={(event) => setRating(event.target.value)} aria-label="Review rating">
          {[5, 4, 3, 2, 1].map((value) => <option value={value} key={value}>{value} / 5</option>)}
        </select>
      </label>
      <label className="admin-form-field"><span>Title (optional)</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} /></label>
      <label className="admin-form-field"><span>Your review</span><textarea value={body} onChange={(event) => setBody(event.target.value)} rows={4} maxLength={5000} required /></label>
      {error && <FormFeedback type="error">{error}</FormFeedback>}
      <button className="button button-primary" type="submit" disabled={saving || !body.trim()}>{saving ? 'Submitting…' : 'Submit review'}</button>
    </form>
  )
}
