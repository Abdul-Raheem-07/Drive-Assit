import { useEffect, useState } from 'react'
import { Check, Save } from 'lucide-react'
import { useAdminData } from '../context/AdminDataContext'

export default function AdminSettingsPage() {
  const { settings, saveSettings } = useAdminData()
  const [form, setForm] = useState(settings)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => setForm(settings), [settings])

  function submit(event) {
    event.preventDefault()
    if (!form.name.trim()) {
      setError('Enter an admin display name.')
      setSaved(false)
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Enter a valid email address.')
      setSaved(false)
      return
    }
    const updated = { ...form, name: form.name.trim(), email: form.email.trim() }
    saveSettings(updated)
    setForm(updated)
    setError('')
    setSaved(true)
  }

  function togglePreference(key) {
    setForm((current) => ({ ...current, notifications: { ...current.notifications, [key]: !current.notifications[key] } }))
    setSaved(false)
  }

  return (
    <div className="admin-page">
      <div className="admin-page-intro"><div><p className="admin-demo-eyebrow">LOCAL DEMO DATA</p><h2>Admin settings</h2><p>Update demo profile display details and notification preferences. No account credentials are managed here.</p></div></div>
      <div className="admin-settings-grid">
        <form className="admin-panel admin-settings-form" onSubmit={submit} noValidate>
          <div className="admin-panel-heading"><div><h3>Profile information</h3><p>Demo-session display details only</p></div></div>
          <label className="admin-form-field"><span>Display name</span><input value={form.name} onChange={(event) => { setForm((current) => ({ ...current, name: event.target.value })); setSaved(false) }} /></label>
          <label className="admin-form-field"><span>Email</span><input type="email" value={form.email} onChange={(event) => { setForm((current) => ({ ...current, email: event.target.value })); setSaved(false) }} /></label>
          {error && <p className="admin-field-error" role="alert">{error}</p>}
          {saved && <p className="admin-success-message" role="status"><Check size={16} /> Demo settings saved. Notification preferences are retained locally.</p>}
          <button type="submit" className="admin-button admin-button-primary"><Save size={16} />Save settings</button>
        </form>
        <section className="admin-panel admin-notifications-panel">
          <div className="admin-panel-heading"><div><h3>Notification preferences</h3><p>Visual preferences for this demo only</p></div></div>
          {[
            ['newUsers', 'New user registrations', 'Show an in-demo preference for account sign-ups.'],
            ['newBookings', 'New booking requests', 'Show an in-demo preference for booking activity.'],
            ['lowStock', 'Low stock reminders', 'Show an in-demo preference for product stock levels.'],
          ].map(([key, title, description]) => (
            <label className="admin-preference-row" key={key}>
              <span><strong>{title}</strong><small>{description}</small></span>
              <input type="checkbox" checked={Boolean(form.notifications?.[key])} onChange={() => togglePreference(key)} />
            </label>
          ))}
          <p className="admin-form-note">Profile display details are not persisted. Only notification preferences are kept in local demo storage; no notifications are sent.</p>
        </section>
      </div>
    </div>
  )
}
