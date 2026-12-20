import { useEffect, useState } from 'react'
import Button from '../../components/common/Button'
import FormFeedback from '../../components/auth/FormFeedback'
import FormField from '../../components/auth/FormField'
import { isValidAuthPhone, isValidEmail } from '../../utils/authValidation'
import { useAuth } from '../../context/AuthContext'
import { getAuthErrorMessage, mapAuthValidationErrors } from '../../features/auth/authErrors'

export default function ProfilePage() {
  const { user, saveProfile } = useAuth()
  const [values, setValues] = useState({ fullName: '', email: '', phone: '' })
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState('')
  const [feedbackType, setFeedbackType] = useState('error')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!user) return
    setValues({ fullName: user.name || '', email: user.email || '', phone: user.phone || '' })
  }, [user])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      const next = { ...current }
      delete next[name]
      return next
    })
    setFeedback('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!values.fullName.trim()) nextErrors.fullName = 'Full name is required.'
    if (!values.email.trim()) nextErrors.email = 'Email is required.'
    else if (!isValidEmail(values.email)) nextErrors.email = 'Enter a valid email address.'
    if (!values.phone.trim()) nextErrors.phone = 'Phone number is required.'
    else if (!isValidAuthPhone(values.phone)) nextErrors.phone = 'Enter a valid phone number.'
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length) {
      setFeedback('')
      return
    }

    setIsSubmitting(true)
    try {
      await saveProfile({
        name: values.fullName,
        email: values.email,
        phone: values.phone,
      })
      setFeedbackType('success')
      setFeedback('Your profile was saved to your account.')
    } catch (error) {
      setErrors(mapAuthValidationErrors(error.errors))
      setFeedbackType('error')
      setFeedback(getAuthErrorMessage(error, 'Could not save your profile. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!user) return <FormFeedback type="error">Your account profile is not available. Please log in again.</FormFeedback>

  const accountType = user.role === 'provider'
    ? 'Service provider'
    : user.role.charAt(0).toUpperCase() + user.role.slice(1)
  const initials = user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="auth-form-card auth-form-card-wide profile-card">
      <div className="profile-summary">
        <span className="profile-avatar" aria-hidden="true">{initials}</span>
        <div className="profile-summary-copy">
          <p className="eyebrow">Your account</p>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
        </div>
        <span className="account-type-badge">{accountType}</span>
      </div>

      {user.role === 'provider' && user.provider_profile?.approval_status === 'pending' && (
        <FormFeedback type="info">Your provider profile is pending approval. Provider approval is not yet available through this demo.</FormFeedback>
      )}

      <div className="auth-form-heading profile-heading">
        <h3>Personal information</h3>
        <p>Review and edit your profile details.</p>
      </div>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-fields-grid">
          <FormField className="form-field-full" name="fullName" label="Full name" value={values.fullName} onChange={handleChange} error={errors.fullName} autoComplete="name" />
          <FormField name="email" label="Email address" type="email" value={values.email} onChange={handleChange} error={errors.email} autoComplete="email" inputMode="email" />
          <FormField name="phone" label="Phone number" type="tel" value={values.phone} onChange={handleChange} error={errors.phone} autoComplete="tel" inputMode="tel" />
          <div className="account-type-readonly">
            <span>Account type</span>
            <strong>{accountType}</strong>
          </div>
        </div>
        {feedback && <FormFeedback type={feedbackType}>{feedback}</FormFeedback>}
        <Button className="auth-submit-button" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? 'Saving changes…' : 'Save changes'}
        </Button>
      </form>
    </div>
  )
}
