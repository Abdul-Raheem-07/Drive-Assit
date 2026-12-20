import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import { CartProvider } from './context/CartContext'
import { BookingProvider } from './context/BookingContext'
import { AdminDataProvider } from './features/admin/context/AdminDataContext'

export default function App() {
  return (
    <AdminDataProvider>
      <BookingProvider>
        <CartProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </CartProvider>
      </BookingProvider>
    </AdminDataProvider>
  )
}