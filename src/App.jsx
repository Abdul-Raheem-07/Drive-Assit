import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import { CartProvider } from './context/CartContext'
import { BookingProvider } from './context/BookingContext'
import { AuthProvider } from './context/AuthContext'
import { AdminDataProvider } from './features/admin/context/AdminDataContext'
import { NotificationsProvider } from './features/notifications/context/NotificationsContext'

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <NotificationsProvider>
          <AdminDataProvider>
            <BookingProvider>
              <CartProvider>
                <AppRoutes />
              </CartProvider>
            </BookingProvider>
          </AdminDataProvider>
        </NotificationsProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}