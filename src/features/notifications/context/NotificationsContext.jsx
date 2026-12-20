import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../../context/AuthContext'
import {
  deleteNotification,
  getUnreadNotificationCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications'

const NotificationsContext = createContext(null)

export function NotificationsProvider({ children }) {
  const { user, isAuthLoading } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refreshUnreadCount = useCallback(async () => {
    if (!user) {
      setUnreadCount(0)
      return
    }
    const count = await getUnreadNotificationCount()
    setUnreadCount(count)
  }, [user])

  const loadNotifications = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError('')
    try {
      const [records, count] = await Promise.all([listNotifications(), getUnreadNotificationCount()])
      setNotifications(records)
      setUnreadCount(count)
    } catch (requestError) {
      setError(requestError.message || 'Notifications could not be loaded.')
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (isAuthLoading) return
    setNotifications([])
    setError('')
    if (!user) {
      setUnreadCount(0)
      return
    }
    refreshUnreadCount().catch((requestError) => {
      setError(requestError.message || 'Notification count could not be loaded.')
    })
  }, [isAuthLoading, refreshUnreadCount, user])

  useEffect(() => {
    if (!user) return undefined
    const handleFocus = () => {
      refreshUnreadCount().catch((requestError) => {
        setError(requestError.message || 'Notification count could not be refreshed.')
      })
    }
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [refreshUnreadCount, user])

  const markRead = useCallback(async (id) => {
    try {
      const response = await markNotificationRead(id)
      setNotifications((current) => current.map((item) => item.id === id ? response.data : item))
      await refreshUnreadCount()
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'Notification could not be marked as read.')
      throw requestError
    }
  }, [refreshUnreadCount])

  const markAllRead = useCallback(async () => {
    try {
      await markAllNotificationsRead()
      setNotifications((current) => current.map((item) => ({ ...item, is_read: true, read_at: new Date().toISOString() })))
      setUnreadCount(0)
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'Notifications could not be marked as read.')
      throw requestError
    }
  }, [])

  const remove = useCallback(async (id) => {
    try {
      const item = notifications.find((notification) => notification.id === id)
      await deleteNotification(id)
      setNotifications((current) => current.filter((notification) => notification.id !== id))
      if (item && !item.is_read) await refreshUnreadCount()
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'Notification could not be deleted.')
      throw requestError
    }
  }, [notifications, refreshUnreadCount])

  const value = useMemo(() => ({
    notifications,
    unreadCount,
    loading,
    error,
    loadNotifications,
    refreshUnreadCount,
    markRead,
    markAllRead,
    remove,
  }), [notifications, unreadCount, loading, error, loadNotifications, refreshUnreadCount, markRead, markAllRead, remove])

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export function useNotifications() {
  const context = useContext(NotificationsContext)
  if (!context) throw new Error('useNotifications must be used within a NotificationsProvider.')
  return context
}
