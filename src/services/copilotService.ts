import type { Product } from '../types/product'
import type { CopilotMessage } from '../types/copilot'

// Demo response mode only. This service has no live AI integration or API key.
export async function sendMessage(
  product: Product,
  _history: CopilotMessage[],
  userMessage: string,
): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 650))
  const text = userMessage.toLowerCase()
  const discounted = product.price * (1 - product.discountPercentage / 100)

  if (text.includes('stock') || text.includes('available')) {
    return `${product.title} is currently ${product.availabilityStatus.toLowerCase()} with ${product.stock} units in stock.`
  }
  if (text.includes('review')) {
    const average = product.reviews?.length
      ? (product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length).toFixed(1)
      : product.rating
    return `Customers have rated ${product.title} ${average}/5 overall. ${product.reviews?.[0] ? `One review says: "${product.reviews[0].comment}"` : 'No detailed reviews are available.'}`
  }
  if (text.includes('specification') || text.includes('feature')) {
    return `${product.title} is a ${product.brand ? `${product.brand} ` : ''}${product.category} product. Key details: ${product.description} It weighs ${product.weight}g and measures ${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth}.`
  }
  if (text.includes('worth') || text.includes('buy') || text.includes('advantages') || text.includes('disadvantages')) {
    return `At $${discounted.toFixed(2)} (${product.discountPercentage}% off), ${product.title} has a ${product.rating}/5 rating and ${product.stock} units available. Its strengths include the listed ${product.rating >= 4 ? 'strong customer rating' : 'product offering'} and current discount; consider the ${product.returnPolicy.toLowerCase()} and your specific needs before buying.`
  }
  if (text.includes('know') || text.includes('purchasing')) {
    return `Before purchasing ${product.title}, check the $${discounted.toFixed(2)} sale price, ${product.stock} units in stock, ${product.warrantyInformation.toLowerCase()}, and ${product.returnPolicy.toLowerCase()}. Minimum order quantity is ${product.minimumOrderQuantity}.`
  }
  return `${product.title} is a ${product.brand ? `${product.brand} ` : ''}${product.category} product priced at $${discounted.toFixed(2)}. It has a ${product.rating}/5 rating, ${product.stock} units in stock, and is described as: ${product.description}`
}
