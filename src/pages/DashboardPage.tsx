import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Boxes, FolderTree, DollarSign, Star } from 'lucide-react'
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Link } from 'react-router-dom'
import { getProducts } from '../services/productService'
import { formatCurrency } from '../utils/format'
import { ErrorState, LoadingState } from '../components/common/Common'

const colors = ['#4f46e5', '#818cf8', '#a5b4fc', '#c7d2fe', '#6366f1', '#3730a3']

export function DashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['dashboard-products'], queryFn: () => getProducts(100, 0) })
  if (isLoading) return <LoadingState text="Preparing dashboard..." />
  if (error) return <ErrorState message={(error as Error).message} retry={() => refetch()} />

  const products = data?.products ?? []
  const categories = Object.entries(products.reduce<Record<string, number>>((acc, product) => {
    acc[product.category] = (acc[product.category] || 0) + 1
    return acc
  }, {})).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  const categoryCount = categories.length
  const averageRating = products.reduce((sum, product) => sum + product.rating, 0) / (products.length || 1)
  const averagePrice = products.reduce((sum, product) => sum + product.price, 0) / (products.length || 1)
  const top = [...products].sort((a, b) => b.rating - a.rating).slice(0, 5)

  const stats = [
    { label: 'Total Products', value: data?.total ?? products.length, icon: Boxes, trend: 'Live inventory' },
    { label: 'Total Categories', value: categoryCount, icon: FolderTree, trend: 'Across catalog' },
    { label: 'Average Rating', value: averageRating.toFixed(1), icon: Star, trend: '+0.4 this month' },
    { label: 'Average Price', value: formatCurrency(averagePrice), icon: DollarSign, trend: 'Portfolio average' },
  ]

  return (
    <div>
      <div className="page-heading">
        <div><h1>Dashboard</h1><p>Monitor product performance and catalog activity.</p></div>
        <Link className="primary-button" to="/products"><Boxes size={16} /> View products</Link>
      </div>
      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon }) => (
          <div className="stat-card" key={label}>
            <div className="stat-copy"><span>{label}</span><strong>{value}</strong></div>
            <div className="stat-icon"><Icon size={18} /></div>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <div className="chart-card">
          <div className="card-head"><h2>Product distribution</h2><span className="mini-muted">By category</span></div>
          <div style={{ height: 265 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories.slice(0, 8)} margin={{ top: 8, right: 5, left: -28, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94a3b8' }} interval={0} tickFormatter={(value) => value.slice(0, 7)} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip />
                <Bar dataKey="value" fill="#4f46e5" radius={[5, 5, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="chart-card">
          <div className="card-head"><h2>Category mix</h2><span className="mini-muted">{categoryCount} categories</span></div>
          <div style={{ height: 265 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categories.slice(0, 6)} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={3}>
                  {categories.slice(0, 6).map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="lower-grid">
        <div className="panel-card">
          <div className="card-head"><h2>Top-rated products</h2><Link to="/products">View all <ArrowUpRight size={12} /></Link></div>
          {top.map((product) => (
            <Link className="product-mini" key={product.id} to={`/products/${product.id}`}>
              <img src={product.thumbnail} alt="" /><div className="mini-copy"><strong>{product.title}</strong><span>{product.category} · ★ {product.rating}</span></div><div className="mini-price">{formatCurrency(product.price)}</div>
            </Link>
          ))}
        </div>
        <div className="panel-card">
          <div className="card-head"><h2>Catalog overview</h2><Link to="/categories">Categories <ArrowUpRight size={12} /></Link></div>
          {categories.slice(0, 5).map((category, index) => (
            <div className="product-mini" key={category.name}>
              <div className="rank">{index + 1}</div><div className="mini-copy"><strong>{category.name}</strong><span>{category.value} products</span></div>
              <div className="progress"><i style={{ width: `${(category.value / categories[0].value) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
