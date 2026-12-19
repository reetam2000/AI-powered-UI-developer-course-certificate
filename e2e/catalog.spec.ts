import { expect, test } from '@playwright/test'
import { products } from '../src/test/products'

test.beforeEach(async ({ page }) => {
  await page.route('https://dummyjson.com/**', async (route) => {
    const url = new URL(route.request().url())
    if (url.pathname === '/products/category-list') {
      await route.fulfill({ json: ['beauty', 'electronics'] })
    } else if (url.pathname === '/products') {
      const limit = Number(url.searchParams.get('limit') ?? 30)
      const skip = Number(url.searchParams.get('skip') ?? 0)
      await route.fulfill({ json: { products: products.slice(skip, limit === 0 ? undefined : skip + limit), total: products.length, skip, limit } })
    } else {
      const id = Number(url.pathname.split('/').pop())
      const product = products.find((item) => item.id === id)
      if (product) await route.fulfill({ json: product })
      else await route.fulfill({ status: 404, json: { message: 'Not found' } })
    }
  })
})

test('browse a category, filter products, and view product reviews', async ({ page }) => {
  await page.goto('/categories')
  await page.getByRole('link', { name: /electronics/ }).click()
  await expect(page.getByLabel('Category')).toHaveValue('electronics')
  await expect(page.getByText('Showing 1–12 of 18')).toBeVisible()
  await page.getByLabel('Stock').selectOption('out')
  await expect(page.getByText('Showing 1–1 of 1')).toBeVisible()
  await page.getByRole('button', { name: 'Actions for Product 25' }).click()
  await page.getByRole('link', { name: 'View Product' }).click()
  await expect(page.getByRole('heading', { name: 'Product 25' })).toBeVisible()
  await page.getByRole('button', { name: 'Customer reviews (1)' }).click()
  await expect(page.getByText('Great product')).toBeVisible()
})

test('search across pages and chat about a product', async ({ page }) => {
  await page.goto('/products')
  await expect(page.getByText('Showing 1–12 of 30')).toBeVisible()
  await page.getByPlaceholder('Search title, brand or category').fill('Product 25')
  await expect(page.getByText('Showing 1–1 of 1')).toBeVisible()
  await page.getByRole('button', { name: 'Actions for Product 25' }).click()
  await page.getByRole('link', { name: 'Copilot', exact: true }).click()
  await page.getByPlaceholder('Ask about Product 25').fill('Is it available?')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByText('Product 25 is currently out of stock with 0 units in stock.')).toBeVisible()
  await page.getByRole('button', { name: 'Clear', exact: true }).click()
  await expect(page.getByText('How can I help with Product 25?')).toBeVisible()
})

test('choose a product from the Copilot landing page without requesting an invalid product', async ({ page }) => {
  const invalidRequests: string[] = []
  page.on('request', (request) => {
    if (request.url().endsWith('/products/NaN')) invalidRequests.push(request.url())
  })
  await page.goto('/copilot')
  await page.getByPlaceholder('Search for a product').fill('Product 2')
  await page.getByRole('button', { name: /Product 2 beauty/ }).first().click()
  await expect(page.getByPlaceholder('Ask about Product 2')).toBeVisible()
  await page.getByPlaceholder('Ask about Product 2').fill('Unsent question')
  await page.getByRole('button', { name: 'Product 3 beauty', exact: true }).click()
  await expect(page.getByPlaceholder('Ask about Product 3')).toHaveValue('')
  expect(invalidRequests).toEqual([])
})
