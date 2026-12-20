import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import { CartProvider } from './context/CartContext'
import { BookingProvider } from './context/BookingContext'
import { AuthProvider } from './context/AuthContext'
import { AdminDataProvider } from './features/admin/context/AdminDataContext'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AdminDataProvider>
          <BookingProvider>
            <CartProvider>
            <AppRoutes />
            </CartProvider>
          </BookingProvider>
        </AdminDataProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}