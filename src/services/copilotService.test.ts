import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeProduct } from '../test/products'
import { sendMessage } from './copilotService'

describe('demo copilot', () => {
  afterEach(() => vi.useRealTimers())

  it('answers stock and review questions using the selected product', async () => {
    vi.useFakeTimers()
    const product = makeProduct(25)
    const stock = sendMessage(product, [], 'Is it available?')
    const reviews = sendMessage(product, [], 'Summarize reviews')
    await vi.runAllTimersAsync()
    expect(await stock).toContain('out of stock with 0 units')
    expect(await reviews).toContain('Great product')
  })
})
