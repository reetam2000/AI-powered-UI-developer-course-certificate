import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getCategories } from '../services/productService'
import { ErrorState, LoadingState } from '../components/common/Common'

export function CategoriesPage() {
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['categories'], queryFn: getCategories })
  if (isLoading) return <LoadingState />
  if (error) return <ErrorState retry={() => refetch()} />
  return (
    <div>
      <div className="page-heading"><div><h1>Categories</h1><p>Browse the product catalog by category.</p></div></div>
      <div className="category-grid">
        {data?.map((category) => (
          <Link to={`/products?category=${encodeURIComponent(category)}`} className="category-card" key={category}>
            <strong>{category.replace(/-/g, ' ')}</strong><span>→</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
