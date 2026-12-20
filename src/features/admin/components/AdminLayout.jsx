import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import { useAdminData } from '../context/AdminDataContext'
import AdminHeader from './AdminHeader'
import AdminSidebar from './AdminSidebar'

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { loading, error } = useAdminData()

  return (
    <div className="admin-app-shell">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && <button className="admin-mobile-backdrop" type="button" onClick={() => setSidebarOpen(false)} aria-label="Close navigation overlay" />}
      <div className="admin-main">
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="admin-content">
          {error && <FormFeedback type="error">{error}</FormFeedback>}
          {loading ? <PageLoader /> : <Outlet />}
        </main>
        <footer className="admin-footer">Drive Assist admin · Development API data; access is enforced by Laravel.</footer>
      </div>
    </div>
  )
}
