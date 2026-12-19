import { useQuery } from '@tanstack/react-query'
import { getCategories, getProductById, getProducts } from '../services/productService'

export function useProducts(limit = 12, skip = 0) {
  return useQuery({
    queryKey: ['products', limit, skip],
    queryFn: () => getProducts(limit, skip),
  })
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => getProductById(id),
    enabled: Number.isFinite(id) && id > 0,
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })
}
