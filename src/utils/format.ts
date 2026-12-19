export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

export function discountedPrice(product: { price: number; discountPercentage: number }) {
  return product.price * (1 - product.discountPercentage / 100)
}
