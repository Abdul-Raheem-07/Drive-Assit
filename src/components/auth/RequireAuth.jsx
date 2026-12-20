import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Container from '../common/Container'
import { useAuth } from '../../context/AuthContext'
import { getRoleHomePath } from '../../features/auth/authNavigation'

export default function RequireAuth({ allowedRoles }) {
  const { user, isAuthLoading } = useAuth()
  const location = useLocation()

  if (isAuthLoading) {
    return (
      <main className="auth-main">
        <Container>
          <div className="auth-form-card" role="status">Checking your account…</div>
        </Container>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user)} replace />
  }

  return <Outlet />
}
