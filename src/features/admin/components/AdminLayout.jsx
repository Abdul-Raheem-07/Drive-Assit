import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import AdminHeader from './AdminHeader'
import AdminSidebar from './AdminSidebar'

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="admin-app-shell">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && <button className="admin-mobile-backdrop" type="button" onClick={() => setSidebarOpen(false)} aria-label="Close navigation overlay" />}
      <div className="admin-main">
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="admin-content"><Outlet /></main>
        <footer className="admin-footer">Drive Assist admin demo · Changes are stored in this browser only.</footer>
      </div>
    </div>
  )
}
