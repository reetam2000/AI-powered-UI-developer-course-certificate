import { apiClient } from './apiClient'
import type { Product, ProductResponse } from '../types/product'

export async function getProducts(limit = 12, skip = 0): Promise<ProductResponse> {
  const { data } = await apiClient.get<ProductResponse>('/products', { params: { limit, skip } })
  return data
}

export async function getProductById(id: number): Promise<Product> {
  const { data } = await apiClient.get<Product>(`/products/${id}`)
  return data
}

export async function getCategories(): Promise<string[]> {
  const { data } = await apiClient.get<string[]>('/products/category-list')
  return data
}

export async function searchProducts(query: string): Promise<ProductResponse> {
  const { data } = await apiClient.get<ProductResponse>('/products/search', { params: { q: query } })
  return data
}

export async function getProductsByCategory(category: string): Promise<ProductResponse> {
  const { data } = await apiClient.get<ProductResponse>(`/products/category/${encodeURIComponent(category)}`)
  return data
}
