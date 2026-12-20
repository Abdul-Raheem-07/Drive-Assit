const validStatuses = new Set([
  'Requested (demo)',
  'Accepted (demo)',
  'In Progress (demo)',
  'Completed (demo)',
  'Cancelled (demo)',
  'Rejected (demo)',
])

export function isValidDemoBookingStatus(status) {
  return validStatuses.has(status)
}

function isValidBooking(booking, services, providers) {
  const service = services.find((item) => item.id === booking?.serviceId)
  const provider = providers.find((item) => item.id === booking?.providerId)
  const serviceProviderMatches = !service || !provider || service.providerIds.includes(provider.id)
  return Boolean(
    booking
    && typeof booking.id === 'string'
    && typeof booking.serviceId === 'string'
    && typeof booking.providerId === 'string'
    && serviceProviderMatches
    && validStatuses.has(booking.status)
    && /^\d{4}-\d{2}-\d{2}$/.test(booking.date)
    && typeof booking.timeSlot === 'string'
    && typeof booking.createdAt === 'string',
  )
}

export function normalizeBookings(savedBookings, sampleBookings, services = [], providers = []) {
  const bookingsById = new Map(sampleBookings.map((booking) => [booking.id, booking]))
  if (!Array.isArray(savedBookings)) return [...bookingsById.values()]

  for (const booking of savedBookings) {
    if (isValidBooking(booking, services, providers)) {
      bookingsById.set(booking.id, { ...bookingsById.get(booking.id), ...booking })
    }
  }
  return [...bookingsById.values()].sort((first, second) => second.createdAt.localeCompare(first.createdAt))
}

export function attachBookingSnapshots(bookings, services, providers) {
  return bookings.map((booking) => {
    const service = services.find((item) => item.id === booking.serviceId)
    const provider = providers.find((item) => item.id === booking.providerId)
    return {
      ...booking,
      serviceSnapshot: booking.serviceSnapshot || (service && {
        id: service.id,
        name: service.name,
        category: service.category,
        image: service.image,
        duration: service.duration,
      }),
      providerSnapshot: booking.providerSnapshot || (provider && {
        id: provider.id,
        name: provider.name,
        category: provider.category,
        location: provider.location,
      }),
    }
  })
}

export function createBookingRecord(details, timestamp = Date.now()) {
  return {
    ...details,
    id: `DA-DEMO-BK-${timestamp.toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    status: 'Requested (demo)',
    createdAt: new Date(timestamp).toISOString(),
  }
}

export function serializeBookings(bookings) {
  return bookings.map((booking) => ({
    id: booking.id,
    serviceId: booking.serviceId,
    providerId: booking.providerId,
    vehicleMake: booking.vehicleMake,
    vehicleModel: booking.vehicleModel,
    date: booking.date,
    timeSlot: booking.timeSlot,
    price: booking.price,
    status: booking.status,
    createdAt: booking.createdAt,
    serviceSnapshot: booking.serviceSnapshot,
    providerSnapshot: booking.providerSnapshot,
  }))
}

export function cancelDemoBooking(bookings, bookingId) {
  return bookings.map((booking) => {
    if (booking.id !== bookingId || booking.status === 'Completed (demo)' || booking.status === 'Cancelled (demo)') {
      return booking
    }
    return { ...booking, status: 'Cancelled (demo)' }
  })
}
