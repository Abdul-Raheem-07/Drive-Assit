import { useEffect } from 'react'
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../../../components/common/Container'
import FormFeedback from '../../../components/auth/FormFeedback'
import PageLoader from '../../../components/common/PageLoader'
import { useNotifications } from '../context/NotificationsContext'

export default function NotificationsPage() {
  const { notifications, loading, error, loadNotifications, markRead, markAllRead, remove } = useNotifications()

  useEffect(() => {
    loadNotifications().catch(() => {})
  }, [loadNotifications])

  if (loading && notifications.length === 0) return <PageLoader />

  return (
    <Container className="store-page notifications-page">
      <header className="store-page-heading">
        <div><p className="eyebrow">Your account</p><h1>Notifications</h1><p>Updates related to your Drive Assist account, orders and bookings.</p></div>
        {notifications.some((item) => !item.is_read) && (
          <button className="button button-secondary" type="button" onClick={() => markAllRead().catch(() => {})}>
            <CheckCheck size={16} aria-hidden="true" /> Mark all as read
          </button>
        )}
      </header>
      {error && <><FormFeedback type="error">{error}</FormFeedback><button className="button button-secondary" type="button" onClick={() => loadNotifications().catch(() => {})}>Retry</button></>}
      {notifications.length ? (
        <div className="notification-list">
          {notifications.map((item) => (
            <article className={`notification-card${item.is_read ? '' : ' notification-unread'}`} key={item.id}>
              <span className="notification-icon"><Bell size={18} aria-hidden="true" /></span>
              <div className="notification-copy">
                <h2>{item.title}</h2>
                <p>{item.message}</p>
                <time dateTime={item.created_at}>{item.created_at ? new Date(item.created_at).toLocaleString('en-PK') : ''}</time>
                {item.url && <Link to={item.url} className="text-link">View related item</Link>}
              </div>
              <div className="notification-actions">
                {!item.is_read && <button className="icon-button" type="button" aria-label="Mark notification as read" onClick={() => markRead(item.id).catch(() => {})}><Check size={17} /></button>}
                <button className="icon-button" type="button" aria-label="Delete notification" onClick={() => remove(item.id).catch(() => {})}><Trash2 size={17} /></button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <section className="notification-empty">
          <Bell size={24} aria-hidden="true" />
          <h2>No notifications yet</h2>
          <p>Account, order and booking updates will appear here.</p>
        </section>
      )}
    </Container>
  )
}
