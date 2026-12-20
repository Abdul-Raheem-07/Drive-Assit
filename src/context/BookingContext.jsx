import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { sampleBookings } from '../data/sampleBookings'
import {
  cancelDemoBooking,
  attachBookingSnapshots,
  createBookingRecord,
  isValidDemoBookingStatus,
  normalizeBookings,
  serializeBookings,
} from '../features/bookings/utils/bookingState'
import { useAdminData } from '../features/admin/context/AdminDataContext'

const BookingContext = createContext(null)
const STORAGE_KEY = 'drive-assist-demo-bookings-v1'

function readBookings(services, providers) {
  if (typeof window === 'undefined') return attachBookingSnapshots(normalizeBookings([], sampleBookings, services, providers), services, providers)
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    return attachBookingSnapshots(normalizeBookings(stored, sampleBookings, services, providers), services, providers)
  } catch (error) {
    console.warn('Drive Assist could not restore saved demo bookings.', error)
    return attachBookingSnapshots(normalizeBookings([], sampleBookings, services, providers), services, providers)
  }
}

export function BookingProvider({ children }) {
  const { services, providers } = useAdminData()
  const [bookings, setBookings] = useState(() => readBookings(services, providers))

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeBookings(bookings)))
    } catch (error) {
      console.warn('Drive Assist could not persist demo bookings in this browser.', error)
    }
  }, [bookings])

  const value = useMemo(() => ({
    bookings,
    getBooking(bookingId) {
      return bookings.find((booking) => booking.id === bookingId)
    },
    createBooking(details) {
      const booking = attachBookingSnapshots([createBookingRecord(details)], services, providers)[0]
      setBookings((current) => attachBookingSnapshots(normalizeBookings([booking, ...current], sampleBookings, services, providers), services, providers))
      return booking
    },
    updateBookingStatus(bookingId, status) {
      if (!isValidDemoBookingStatus(status)) return false
      setBookings((current) => current.map((booking) => booking.id === bookingId ? { ...booking, status } : booking))
      return true
    },
    cancelBooking(bookingId) {
      setBookings((current) => cancelDemoBooking(current, bookingId))
    },
  }), [bookings, services, providers])

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

export function useBookings() {
  const context = useContext(BookingContext)
  if (!context) throw new Error('useBookings must be used within a BookingProvider.')
  return context
}
