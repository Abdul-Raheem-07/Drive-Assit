// Runtime validation coverage for Laravel-compatible authentication phone validation.
import { describe, expect, it } from 'vitest'
import { isValidAuthPhone } from './authValidation'

describe('authentication phone validation', () => {
  it('accepts phone values within the Laravel character limit', () => {
    expect(isValidAuthPhone('+92 300 1234567')).toBe(true)
    expect(isValidAuthPhone('123456789012345678901234')).toBe(true)
  })

  it('rejects values outside Laravel format and length rules', () => {
    expect(isValidAuthPhone('1234567890123456789012345')).toBe(false)
    expect(isValidAuthPhone('abc-12345')).toBe(false)
    expect(isValidAuthPhone('       ')).toBe(false)
  })
})
