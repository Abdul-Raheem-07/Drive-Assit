import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import OrderCard from './OrderCard'

describe('OrderCard', () => {
  it('renders an order with its items and total', () => {
    const markup = renderToStaticMarkup(createElement(
      MemoryRouter,
      null,
      createElement(OrderCard, {
        order: {
          id: 'DA-261223-ABC12345',
          status: 'pending',
          date: '2026-12-23',
          subtotal: 100,
          delivery_fee: 350,
          total: 450,
          items: [{ product_name: 'Brake Pad', quantity: 1, unit_price: 100 }],
        },
      }),
    ))

    expect(markup).toContain('DA-261223-ABC12345')
    expect(markup).toContain('Brake Pad')
    expect(markup).toContain('View details')
  })
})
