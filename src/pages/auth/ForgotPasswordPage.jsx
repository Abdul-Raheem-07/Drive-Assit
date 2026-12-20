import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/common/Button'
import FormFeedback from '../../components/auth/FormFeedback'
import FormField from '../../components/auth/FormField'
import { isValidEmail } from '../../utils/authValidation'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim()) {
      setError('Email is required.')
      setFeedback('')
      return
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.')
      setFeedback('')
      return
    }

    setError('')
    setFeedback('Your email address is valid. Password reset is not connected yet, so no reset email was sent.')
  }

  return (
    <div className="auth-form-card">
      <div className="auth-form-heading">
        <p className="eyebrow">Account help</p>
        <h2>Reset your password</h2>
        <p>Enter the email address associated with your account.</p>
      </div>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <FormField
          name="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setError('')
            setFeedback('')
          }}
          error={error}
          autoComplete="email"
          inputMode="email"
        />
        {feedback && <FormFeedback type="success">{feedback}</FormFeedback>}
        <Button className="auth-submit-button" type="submit">Continue</Button>
      </form>
      <p className="auth-switch-prompt">
        Remember your password? <Link className="auth-inline-link" to="/login">Back to log in</Link>
      </p>
    </div>
  )
}
