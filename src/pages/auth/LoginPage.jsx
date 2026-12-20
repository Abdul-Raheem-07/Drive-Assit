import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../components/common/Button'
import FormFeedback from '../../components/auth/FormFeedback'
import FormField from '../../components/auth/FormField'
import PasswordField from '../../components/auth/PasswordField'
import { useAuth } from '../../context/AuthContext'
import { getAuthErrorMessage, mapAuthValidationErrors } from '../../features/auth/authErrors'
import { getRoleRedirectPath } from '../../features/auth/authNavigation'
import { isValidEmail } from '../../utils/authValidation'

export default function LoginPage() {
  const { signIn, authNotice } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (authNotice) setFeedback(authNotice)
    else if (location.state?.authNotice) setFeedback(location.state.authNotice)
  }, [authNotice, location.state])

  function handleChange(event) {
    const { name, value, checked, type } = event.target
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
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
    if (!values.email.trim()) nextErrors.email = 'Email is required.'
    else if (!isValidEmail(values.email)) nextErrors.email = 'Enter a valid email address.'
    if (!values.password) nextErrors.password = 'Password is required.'
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length) {
      setFeedback('')
      return
    }

    setIsSubmitting(true)
    try {
      const user = await signIn(values)
      navigate(getRoleRedirectPath(user, location.state?.from?.pathname), { replace: true })
    } catch (error) {
      setErrors(mapAuthValidationErrors(error.errors))
      setFeedback(getAuthErrorMessage(error, 'Could not sign in. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-form-card">
      <div className="auth-form-heading">
        <p className="eyebrow">Welcome back</p>
        <h2>Log in to Drive Assist</h2>
        <p>Access your account and keep your vehicle care close at hand.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <FormField
          name="email"
          label="Email address"
          type="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          inputMode="email"
        />
        <PasswordField
          name="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
        />
        <div className="login-options">
          <label className="checkbox-label">
            <input name="remember" type="checkbox" checked={values.remember} onChange={handleChange} />
            <span>Remember me</span>
          </label>
          <Link className="auth-inline-link" to="/forgot-password">Forgot password?</Link>
        </div>
        {feedback && <FormFeedback type="error">{feedback}</FormFeedback>}
        <Button className="auth-submit-button" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Log in'}
        </Button>
      </form>

      <p className="auth-switch-prompt">
        New to Drive Assist? <Link className="auth-inline-link" to="/register">Create an account</Link>
      </p>
    </div>
  )
}
