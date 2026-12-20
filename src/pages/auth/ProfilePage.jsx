import { useState } from 'react'
import Button from '../../components/common/Button'
import FormFeedback from '../../components/auth/FormFeedback'
import FormField from '../../components/auth/FormField'
import { isValidEmail, isValidPhone } from '../../utils/authValidation'

const initialProfile = {
  fullName: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  phone: '+92 300 1234567',
  accountType: 'Customer',
}

export default function ProfilePage() {
  const [profile, setProfile] = useState(initialProfile)
  const [values, setValues] = useState(initialProfile)
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState('')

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

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!values.fullName.trim()) nextErrors.fullName = 'Full name is required.'
    if (!values.email.trim()) nextErrors.email = 'Email is required.'
    else if (!isValidEmail(values.email)) nextErrors.email = 'Enter a valid email address.'
    if (!values.phone.trim()) nextErrors.phone = 'Phone number is required.'
    else if (!isValidPhone(values.phone)) nextErrors.phone = 'Enter a valid phone number.'
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length) {
      setFeedback('')
      return
    }

    setProfile((current) => ({ ...current, ...values }))
    setFeedback('Profile details updated in this page preview only. Changes were not sent to or saved by a backend.')
  }

  const initials = profile.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="auth-form-card auth-form-card-wide profile-card">
      <div className="profile-summary">
        <span className="profile-avatar" aria-hidden="true">{initials}</span>
        <div className="profile-summary-copy">
          <p className="eyebrow">Your account</p>
          <h2>{profile.fullName}</h2>
          <p>{profile.email}</p>
        </div>
        <span className="account-type-badge">{profile.accountType}</span>
      </div>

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
            <strong>{profile.accountType}</strong>
          </div>
        </div>
        {feedback && <FormFeedback type="success">{feedback}</FormFeedback>}
        <Button className="auth-submit-button" type="submit">Save changes</Button>
      </form>
    </div>
  )
}
