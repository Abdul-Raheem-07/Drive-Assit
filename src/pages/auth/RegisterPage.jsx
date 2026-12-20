import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../components/common/Button'
import FormFeedback from '../../components/auth/FormFeedback'
import FormField from '../../components/auth/FormField'
import PasswordField from '../../components/auth/PasswordField'
import { useAuth } from '../../context/AuthContext'
import { getAuthErrorMessage, mapAuthValidationErrors } from '../../features/auth/authErrors'
import { getRoleHomePath } from '../../features/auth/authNavigation'
import {
  validateContactFields,
  validateNewPassword,
} from '../../utils/authValidation'

const serviceCategories = [
  { value: 'repair', label: 'Repair & maintenance' },
  { value: 'towing', label: 'Towing & roadside assistance' },
  { value: 'ev-charging', label: 'EV charging' },
  { value: 'tyres', label: 'Tyre & wheel services' },
  { value: 'inspection', label: 'Inspection & diagnostics' },
  { value: 'detailing', label: 'Car wash & detailing' },
  { value: 'battery-electrical', label: 'Battery & electrical' },
  { value: 'other', label: 'Other automotive services' },
]

const initialValues = {
  accountType: 'customer',
  fullName: '',
  businessName: '',
  ownerName: '',
  email: '',
  phone: '',
  serviceCategory: '',
  businessAddress: '',
  password: '',
  confirmPassword: '',
}

export default function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState('')
  const [feedbackType, setFeedbackType] = useState('error')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isProvider = values.accountType === 'provider'

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      if (name === 'accountType') return {}
      const next = { ...current }
      delete next[name]
      if (name === 'password') delete next.confirmPassword
      return next
    })
    setFeedback('')
  }

  function validate() {
    const nextErrors = isProvider
      ? validateContactFields(values, { nameField: 'ownerName', nameLabel: 'Owner name' })
      : validateContactFields(values)

    if (isProvider) {
      if (!values.businessName.trim()) nextErrors.businessName = 'Business name is required.'
      if (!values.serviceCategory) nextErrors.serviceCategory = 'Select a service category.'
      if (!values.businessAddress.trim()) nextErrors.businessAddress = 'Business address is required.'
    }

    return { ...nextErrors, ...validateNewPassword(values.password, values.confirmPassword) }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      setFeedback('')
      return
    }

    setFeedback('')
    setIsSubmitting(true)
    try {
      const user = await signUp(values)
      navigate(getRoleHomePath(user), { replace: true })
    } catch (error) {
      setErrors(mapAuthValidationErrors(error.errors, { isProvider }))
      setFeedbackType('error')
      setFeedback(getAuthErrorMessage(error, 'Could not create your account. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-form-card auth-form-card-wide">
      <div className="auth-form-heading">
        <p className="eyebrow">Join Drive Assist</p>
        <h2>Create your account</h2>
        <p>Choose how you’ll use Drive Assist. You can update your details later.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <fieldset className="account-type-fieldset">
          <legend>Account type</legend>
          <div className="account-type-options">
            <label className={`account-type-option${!isProvider ? ' account-type-selected' : ''}`}>
              <input type="radio" name="accountType" value="customer" checked={!isProvider} onChange={handleChange} />
              <span><strong>Customer</strong><small>Find vehicle services and parts</small></span>
            </label>
            <label className={`account-type-option${isProvider ? ' account-type-selected' : ''}`}>
              <input type="radio" name="accountType" value="provider" checked={isProvider} onChange={handleChange} />
              <span><strong>Service provider</strong><small>Share your automotive services</small></span>
            </label>
          </div>
        </fieldset>

        <div className="auth-fields-grid">
          {isProvider ? (
            <>
              <FormField name="businessName" label="Business / provider name" value={values.businessName} onChange={handleChange} error={errors.businessName} autoComplete="organization" />
              <FormField name="ownerName" label="Owner full name" value={values.ownerName} onChange={handleChange} error={errors.ownerName} autoComplete="name" />
            </>
          ) : (
            <FormField className="form-field-full" name="fullName" label="Full name" value={values.fullName} onChange={handleChange} error={errors.fullName} autoComplete="name" />
          )}
          <FormField name="email" label="Email address" type="email" value={values.email} onChange={handleChange} error={errors.email} autoComplete="email" inputMode="email" />
          <FormField name="phone" label="Phone number" type="tel" value={values.phone} onChange={handleChange} error={errors.phone} autoComplete="tel" inputMode="tel" />
          {isProvider && (
            <>
              <FormField as="select" name="serviceCategory" label="Service category" value={values.serviceCategory} onChange={handleChange} error={errors.serviceCategory} options={serviceCategories} />
              <FormField name="businessAddress" label="Business address" value={values.businessAddress} onChange={handleChange} error={errors.businessAddress} autoComplete="street-address" />
            </>
          )}
          <PasswordField name="password" label="Password" value={values.password} onChange={handleChange} error={errors.password} autoComplete="new-password" hint="Use at least 8 characters." />
          <PasswordField name="confirmPassword" label="Confirm password" value={values.confirmPassword} onChange={handleChange} error={errors.confirmPassword} autoComplete="new-password" />
        </div>

        {feedback && <FormFeedback type={feedbackType}>{feedback}</FormFeedback>}
        <Button className="auth-submit-button" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="auth-switch-prompt">
        Already have an account? <Link className="auth-inline-link" to="/login">Log in</Link>
      </p>
    </div>
  )
}
