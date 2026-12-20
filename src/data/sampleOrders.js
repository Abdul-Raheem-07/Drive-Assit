export const sampleOrders = [
  {
    id: 'DA-DEMO-1042',
    date: '2026-12-12',
    status: 'Delivered',
    paymentMethod: 'Cash on Delivery',
    delivery: {
      name: 'Alex Morgan',
      email: 'alex.morgan@example.com',
      phone: '+92 300 1234567',
      address: '24 Model Town Link Road',
      city: 'Lahore',
    },
    items: [
      { productId: 'engine-air-filter', quantity: 1 },
      { productId: 'brake-pad-set', quantity: 1 },
    ],
    deliveryCharge: 350,
  },
  {
    id: 'DA-DEMO-1031',
    date: '2026-11-28',
    status: 'In transit',
    paymentMethod: 'Cash on Delivery',
    delivery: {
      name: 'Alex Morgan',
      email: 'alex.morgan@example.com',
      phone: '+92 300 1234567',
      address: '24 Model Town Link Road',
      city: 'Lahore',
    },
    items: [{ productId: 'all-season-tyre', quantity: 2 }],
    deliveryCharge: 500,
  },
]
