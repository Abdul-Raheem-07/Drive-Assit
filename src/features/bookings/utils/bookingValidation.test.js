import { describe, expect, it } from 'vitest'
import { getLocalDateString } from './bookingValidation'

describe('booking date formatting', () => {
  it('uses the provider timezone when selecting the minimum appointment date', () => {
    expect(getLocalDateString(new Date('2027-01-01T22:00:00Z'), 'Asia/Karachi')).toBe('2027-01-02')
  })
})
