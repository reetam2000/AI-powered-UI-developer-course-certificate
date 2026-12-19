import type { Product } from '../types/product'

export function makeProduct(id: number, overrides: Partial<Product> = {}): Product {
  return {
    id,
    title: `Product ${id}`,
    description: `Description for product ${id}`,
    category: id > 12 ? 'electronics' : 'beauty',
    price: id,
    discountPercentage: 10,
    rating: id > 12 ? 4.5 : 3.5,
    stock: id === 25 ? 0 : 20,
    tags: [],
    brand: 'Example',
    sku: `SKU-${id}`,
    weight: 100,
    dimensions: { width: 1, height: 2, depth: 3 },
    warrantyInformation: 'One year warranty',
    shippingInformation: 'Ships tomorrow',
    availabilityStatus: id === 25 ? 'Out of Stock' : 'In Stock',
    returnPolicy: '30 day returns',
    minimumOrderQuantity: 1,
    thumbnail: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
    images: [],
    reviews: [{ rating: 5, comment: 'Great product', date: '2025-01-01', reviewerName: 'Taylor', reviewerEmail: 'taylor@example.test' }],
    ...overrides,
  }
}

export const products = Array.from({ length: 30 }, (_, index) => makeProduct(index + 1))
