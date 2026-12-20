import { Route, Routes } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout'
import AuthLayout from '../layouts/AuthLayout'
import HomePage from '../pages/HomePage'
import NotFoundPage from '../pages/NotFoundPage'
import Container from '../components/common/Container'
import RequireAuth from '../components/auth/RequireAuth'
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'
import ProfilePage from '../pages/auth/ProfilePage'
import PartsPage from '../features/parts/pages/PartsPage'
import ProductPage from '../features/parts/pages/ProductPage'
import CartPage from '../features/parts/pages/CartPage'
import CheckoutPage from '../features/parts/pages/CheckoutPage'
import OrdersPage from '../features/orders/pages/OrdersPage'
import OrderDetailsPage from '../features/orders/pages/OrderDetailsPage'
import ServicesPage from '../features/services/pages/ServicesPage'
import ServiceDetailsPage from '../features/services/pages/ServiceDetailsPage'
import ProvidersPage from '../features/services/pages/ProvidersPage'
import ProviderProfilePage from '../features/services/pages/ProviderProfilePage'
import BookingPage from '../features/bookings/pages/BookingPage'
import BookingsPage from '../features/bookings/pages/BookingsPage'
import BookingDetailsPage from '../features/bookings/pages/BookingDetailsPage'
import AdminLayout from '../features/admin/components/AdminLayout'
import AdminDashboardPage from '../features/admin/pages/AdminDashboardPage'
import AdminUsersPage from '../features/admin/pages/AdminUsersPage'
import AdminProvidersPage from '../features/admin/pages/AdminProvidersPage'
import AdminProductsPage from '../features/admin/pages/AdminProductsPage'
import AdminCategoriesPage from '../features/admin/pages/AdminCategoriesPage'
import AdminServicesPage from '../features/admin/pages/AdminServicesPage'
import AdminOrdersPage from '../features/admin/pages/AdminOrdersPage'
import AdminBookingsPage from '../features/admin/pages/AdminBookingsPage'
import AdminReviewsPage from '../features/admin/pages/AdminReviewsPage'
import AdminSettingsPage from '../features/admin/pages/AdminSettingsPage'
import ProviderDashboardPage from '../features/provider/pages/ProviderDashboardPage'
import NotificationsPage from '../features/notifications/pages/NotificationsPage'

const placeholderPages = {
  compare: {
    title: 'Compare cars',
    description: 'Vehicle comparison is coming soon. The comparison experience will be added by the relevant project team.',
  },
}

function PlaceholderPage({ title, description }) {
  return (
    <Container className="placeholder-page">
      <p className="eyebrow">Drive Assist</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </Container>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<RequireAuth allowedRoles={['admin']} />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="providers" element={<AdminProvidersPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="services" element={<AdminServicesPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>
      <Route element={<AuthLayout />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route element={<RequireAuth />}>
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="parts" element={<PartsPage />} />
        <Route path="parts/:productId" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route element={<RequireAuth />}>
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>
        <Route element={<RequireAuth allowedRoles={['customer']} />}>
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="my-orders" element={<OrdersPage />} />
          <Route path="my-orders/:orderId" element={<OrderDetailsPage />} />
        </Route>
        <Route path="services" element={<ServicesPage />} />
        <Route path="services/:serviceId" element={<ServiceDetailsPage />} />
        <Route path="providers" element={<ProvidersPage />} />
        <Route path="providers/:providerId" element={<ProviderProfilePage />} />
        <Route element={<RequireAuth allowedRoles={['customer']} />}>
          <Route path="book-service/:serviceId" element={<BookingPage />} />
          <Route path="my-bookings" element={<BookingsPage />} />
          <Route path="my-bookings/:bookingId" element={<BookingDetailsPage />} />
        </Route>
        <Route element={<RequireAuth allowedRoles={['provider']} />}>
          <Route path="provider/dashboard" element={<ProviderDashboardPage />} />
        </Route>
        {Object.entries(placeholderPages).map(([path, page]) => (
          <Route key={path} path={path} element={<PlaceholderPage {...page} />} />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}