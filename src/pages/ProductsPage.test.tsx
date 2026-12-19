import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeProduct, products } from '../test/products'
import { ProductsPage } from './ProductsPage'
import { getCategories, getProducts } from '../services/productService'

vi.mock('../services/productService', () => ({
  getProducts: vi.fn(),
  getCategories: vi.fn(),
  getProductById: vi.fn(),
}))

function renderPage(path = '/products') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}><ProductsPage /></MemoryRouter></QueryClientProvider>)
}

describe('product catalog', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getCategories).mockResolvedValue(['beauty', 'electronics'])
    vi.mocked(getProducts).mockResolvedValue({ products, total: products.length, skip: 0, limit: 0 })
  })

  it('searches the full catalog, reports filtered counts, and clears filters', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Showing 1–12 of 30')
    expect(getProducts).toHaveBeenCalledWith(0, 0)
    await user.type(screen.getByPlaceholderText('Search title, brand or category'), 'Product 25')
    expect(await screen.findByText('Showing 1–1 of 1')).toBeInTheDocument()
    expect(within(screen.getByRole('table')).getByText('Product 25')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(await screen.findByText('Showing 1–12 of 30')).toBeInTheDocument()
  })

  it('applies category links and paginates filtered results', async () => {
    const user = userEvent.setup()
    renderPage('/products?category=electronics')
    expect(await screen.findByText('Showing 1–12 of 18')).toBeInTheDocument()
    expect(screen.getByLabelText('Category')).toHaveValue('electronics')
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByText('Showing 13–18 of 18')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Stock'), 'out')
    expect(screen.getByText('Showing 1–1 of 1')).toBeInTheDocument()
    expect(within(screen.getByRole('table')).getByText('Product 25')).toBeInTheDocument()
  })

  it('shows an error and retries a failed request', async () => {
    const user = userEvent.setup()
    vi.mocked(getProducts).mockRejectedValueOnce(new Error('Catalog unavailable'))
    renderPage()
    expect(await screen.findByText('Catalog unavailable')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Showing 1–12 of 30')).toBeInTheDocument()
  })

  it('sorts the entire catalog and keeps later page numbers available', async () => {
    const user = userEvent.setup()
    const catalog = Array.from({ length: 75 }, (_, index) => makeProduct(index + 1))
    vi.mocked(getProducts).mockResolvedValue({ products: catalog, total: 75, skip: 0, limit: 0 })
    renderPage()
    await screen.findByText('Showing 1–12 of 75')
    await user.selectOptions(screen.getByLabelText('Sort'), 'price-desc')
    expect(within(screen.getByRole('table')).getByText('Product 75')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '5', exact: true }))
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByText('Showing 61–72 of 75')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '6', exact: true })).toHaveClass('active')
  })
})
