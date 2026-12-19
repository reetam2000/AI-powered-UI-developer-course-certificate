import { useState } from 'react'
import { ArrowLeft, Bot, Star } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useProduct } from '../hooks/useProducts'
import { ErrorState, LoadingState } from '../components/common/Common'
import { discountedPrice, formatCurrency } from '../utils/format'

export function ProductDetailsPage() {
  const { id } = useParams()
  const { data: product, isLoading, error, refetch } = useProduct(Number(id))
  const [selectedImage, setSelectedImage] = useState(0)
  const [tab, setTab] = useState<'details' | 'reviews'>('details')

  if (isLoading) return <LoadingState text="Loading product details..." />
  if (error) return <ErrorState message={(error as Error).message} retry={() => refetch()} />
  if (!product) return <ErrorState message="Product not found." />

  const images = product.images?.length ? product.images : [product.thumbnail]
  const salePrice = discountedPrice(product)

  return (
    <div>
      <div className="page-heading">
        <div><Link className="back-link" to="/products"><ArrowLeft size={15} /> Back to products</Link><h1>Product details</h1></div>
        <Link className="primary-button" to={`/products/${product.id}/copilot`}><Bot size={16} /> Open Copilot</Link>
      </div>
      <div className="detail-grid">
        <div className="detail-card">
          <div className="main-image-wrap"><img src={images[selectedImage] || product.thumbnail} alt={product.title} onError={(event) => { event.currentTarget.src = product.thumbnail }} /></div>
          <div className="thumbnail-row">{images.map((image, index) => <button className={selectedImage === index ? 'active' : ''} key={image} onClick={() => setSelectedImage(index)}><img src={image} alt={`${product.title} ${index + 1}`} /></button>)}</div>
        </div>
        <div className="detail-card">
          <div className="detail-title-row"><div><span className="eyebrow">{product.category}</span><h1>{product.title}</h1><div className="detail-meta"><span>{product.brand || 'Unbranded'}</span><b>•</b><span>Product #{product.id}</span></div></div><span className="availability">{product.availabilityStatus}</span></div>
          <div className="detail-price-row"><strong>{formatCurrency(salePrice)}</strong>{product.discountPercentage > 0 && <><span className="old-price">{formatCurrency(product.price)}</span><span className="discount-pill">-{Math.round(product.discountPercentage)}%</span></>}</div>
          <div className="detail-rating"><Star size={14} fill="#f59e0b" /> <b>{product.rating}</b><span>customer rating</span></div>
          <p className="detail-description">{product.description}</p>
          <div className="spec-grid">
            <div className="spec-item"><span>Stock</span><strong>{product.stock} units</strong></div>
            <div className="spec-item"><span>SKU</span><strong>{product.sku}</strong></div>
            <div className="spec-item"><span>Weight</span><strong>{product.weight}g</strong></div>
            <div className="spec-item"><span>Minimum order</span><strong>{product.minimumOrderQuantity} units</strong></div>
            <div className="spec-item"><span>Dimensions</span><strong>{product.dimensions.width} × {product.dimensions.height} × {product.dimensions.depth}</strong></div>
            <div className="spec-item"><span>Warranty</span><strong>{product.warrantyInformation}</strong></div>
            <div className="spec-item"><span>Shipping</span><strong>{product.shippingInformation}</strong></div>
            <div className="spec-item"><span>Returns</span><strong>{product.returnPolicy}</strong></div>
          </div>
          <div className="detail-tags">{product.tags?.map((tag) => <span key={tag}>{tag}</span>)}</div>
          <div className="tabs"><button className={tab === 'details' ? 'active' : ''} onClick={() => setTab('details')}>Product information</button><button className={tab === 'reviews' ? 'active' : ''} onClick={() => setTab('reviews')}>Customer reviews ({product.reviews?.length ?? 0})</button></div>
          {tab === 'reviews' && <div className="reviews">{product.reviews?.map((review, index) => <div className="review" key={index}><div className="review-head"><strong>{review.reviewerName}</strong><span>★ {review.rating}</span></div><p>{review.comment}</p></div>)}</div>}
        </div>
      </div>
    </div>
  )
}
