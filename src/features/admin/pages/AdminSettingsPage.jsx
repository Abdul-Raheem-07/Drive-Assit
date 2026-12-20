import { useEffect, useState } from 'react'
import { Check, Save } from 'lucide-react'
import { useAdminData } from '../context/AdminDataContext'

export default function AdminSettingsPage() {
  const { settings, saveSettings } = useAdminData()
  const [form, setForm] = useState(settings)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => setForm(settings), [settings])

  async function submit(event) {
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
    const success = await saveSettings(updated)
    if (!success) {
      setError('Settings could not be saved. Check the API error shown above and try again.')
      setSaved(false)
      return
    }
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
      <div className="admin-page-intro"><div><p className="admin-demo-eyebrow">ADMINISTRATION</p><h2>Admin settings</h2><p>Update your administrator profile and notification preferences through the backend.</p></div></div>
      <div className="admin-settings-grid">
        <form className="admin-panel admin-settings-form" onSubmit={submit} noValidate>
          <div className="admin-panel-heading"><div><h3>Profile information</h3><p>Administrator account details</p></div></div>
          <label className="admin-form-field"><span>Display name</span><input value={form.name} onChange={(event) => { setForm((current) => ({ ...current, name: event.target.value })); setSaved(false) }} /></label>
          <label className="admin-form-field"><span>Email</span><input type="email" value={form.email} onChange={(event) => { setForm((current) => ({ ...current, email: event.target.value })); setSaved(false) }} /></label>
          {error && <p className="admin-field-error" role="alert">{error}</p>}
          {saved && <p className="admin-success-message" role="status"><Check size={16} /> Settings saved successfully.</p>}
          <button type="submit" className="admin-button admin-button-primary"><Save size={16} />Save settings</button>
        </form>
        <section className="admin-panel admin-notifications-panel">
          <div className="admin-panel-heading"><div><h3>Notification preferences</h3><p>Choose which account activity to highlight</p></div></div>
          {[
            ['newUsers', 'New user registrations', 'Preference for account sign-up notifications.'],
            ['newBookings', 'New booking requests', 'Preference for booking activity notifications.'],
            ['lowStock', 'Low stock reminders', 'Preference for product stock notifications.'],
          ].map(([key, title, description]) => (
            <label className="admin-preference-row" key={key}>
              <span><strong>{title}</strong><small>{description}</small></span>
              <input type="checkbox" checked={Boolean(form.notifications?.[key])} onChange={() => togglePreference(key)} />
            </label>
          ))}
          <p className="admin-form-note">Both the profile changes and notification preferences are saved to the backend.</p>
        </section>
      </div>
    </div>
  )
}
