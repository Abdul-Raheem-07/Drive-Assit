import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function LogoutButton({ className = '', children = 'Log out', onClick }) {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleLogout() {
    if (isSubmitting) return
    onClick?.()
    setIsSubmitting(true)

    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch {
      navigate('/login', {
        replace: true,
        state: {
          authNotice: 'Your local session was cleared, but the server could not confirm token revocation. Please try logging in again.',
        },
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <button
      className={`logout-action-button ${className}`.trim()}
      type="button"
      onClick={handleLogout}
      disabled={isSubmitting}
      aria-busy={isSubmitting}
    >
      {isSubmitting ? 'Signing out…' : children}
    </button>
  )
}
