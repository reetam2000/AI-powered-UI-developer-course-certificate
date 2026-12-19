import { describe, expect, it } from 'vitest'
import { discountedPrice, formatCurrency } from './format'

describe('product pricing', () => {
  it('calculates the discounted price and formats it as USD', () => {
    expect(formatCurrency(discountedPrice({ price: 99.99, discountPercentage: 15 }))).toBe('$84.99')
    expect(formatCurrency(discountedPrice({ price: 10, discountPercentage: 0 }))).toBe('$10.00')
  })
})
