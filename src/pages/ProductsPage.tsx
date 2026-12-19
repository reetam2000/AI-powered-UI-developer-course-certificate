import { useEffect, useMemo, useState } from 'react'
import { MoreHorizontal, Search, Eye, Bot, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCategories, useProducts } from '../hooks/useProducts'
import { EmptyState, ErrorState, LoadingState } from '../components/common/Common'
import { formatCurrency } from '../utils/format'
import type { Product } from '../types/product'

export function ProductsPage() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(12)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') ?? ''
  const [stock, setStock] = useState('')
  const [rating, setRating] = useState('')
  const [sort, setSort] = useState('default')
  const [openMenu, setOpenMenu] = useState<number | null>(null)

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search), 350)
    return () => window.clearTimeout(timeout)
  }, [search])

  const { data, isLoading, error, refetch } = useProducts(0, 0)
  const categoriesQuery = useCategories()

  const filteredProducts = useMemo(() => {
    let list = data?.products ? [...data.products] : []
    if (debouncedSearch) {
      const term = debouncedSearch.toLowerCase()
      list = list.filter((product) => `${product.title} ${product.brand ?? ''} ${product.category}`.toLowerCase().includes(term))
    }
    if (category) list = list.filter((product) => product.category === category)
    if (stock === 'in') list = list.filter((product) => product.stock > 0)
    if (stock === 'out') list = list.filter((product) => product.stock === 0)
    if (rating) list = list.filter((product) => product.rating >= Number(rating))
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price)
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating)
    if (sort === 'name') list.sort((a, b) => a.title.localeCompare(b.title))
    return list
  }, [data, debouncedSearch, category, stock, rating, sort])
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const skip = (currentPage - 1) * pageSize
  const products = filteredProducts.slice(skip, skip + pageSize)

  const setCategory = (value: string) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set('category', value)
    else params.delete('category')
    setSearchParams(params)
    setPage(1)
  }

  const clearFilters = () => {
    setSearch(''); setDebouncedSearch(''); setCategory(''); setStock(''); setRating(''); setSort('default'); setPage(1)
  }

  if (isLoading) return <LoadingState text="Loading products..." />
  if (error) return <ErrorState message={(error as Error).message} retry={() => refetch()} />

  const firstPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
  const hasFilters = search || category || stock || rating || sort !== 'default'

  return (
    <div onClick={() => openMenu !== null && setOpenMenu(null)}>
      <div className="page-heading"><div><h1>All Products</h1><p>Browse and manage your product catalog.</p></div><button className="primary-button">Export catalog</button></div>
      <div className="toolbar" onClick={(event) => event.stopPropagation()}>
        <label className="search-box"><Search size={15} /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search title, brand or category" /></label>
        <select aria-label="Category" className="filter-select" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All categories</option>{categoriesQuery.data?.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select aria-label="Stock" className="filter-select" value={stock} onChange={(event) => { setStock(event.target.value); setPage(1) }}><option value="">All stock</option><option value="in">In stock</option><option value="out">Out of stock</option></select>
        <select aria-label="Rating" className="filter-select" value={rating} onChange={(event) => { setRating(event.target.value); setPage(1) }}><option value="">Any rating</option><option value="4.5">4.5+</option><option value="4">4.0+</option><option value="3">3.0+</option></select>
        <select aria-label="Sort" className="filter-select" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1) }}><option value="default">Sort: Default</option><option value="price-asc">Price: Low to high</option><option value="price-desc">Price: High to low</option><option value="rating">Highest rated</option><option value="name">Name: A-Z</option></select>
        <div className="toolbar-spacer" />
        {hasFilters && <button className="clear-button" onClick={clearFilters}>Clear all</button>}
      </div>
      {products.length === 0 ? <div className="table-card"><EmptyState title="No products found" text="Try changing or clearing your filters." /></div> : (
        <>
          <div className="table-card">
            <table className="product-table">
              <thead><tr><th>Product</th><th>Category</th><th>Brand</th><th>Price</th><th>Rating</th><th>Stock</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((product: Product) => (
                  <tr key={product.id}>
                    <td><div className="product-title-cell"><img className="product-thumb" src={product.thumbnail} alt="" /><div><strong>{product.title}</strong><span>#{product.id} · SKU {product.sku}</span></div></div></td>
                    <td><span className="category-pill">{product.category}</span></td><td>{product.brand || '—'}</td><td><strong>{formatCurrency(product.price)}</strong></td>
                    <td><span className="rating">★ {product.rating}</span></td><td><span className={`stock ${product.stock < 10 ? 'low' : ''}`}>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span></td>
                    <td><ProductMenu product={product} open={openMenu === product.id} onToggle={() => setOpenMenu(openMenu === product.id ? null : product.id)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pagination">
              <span>Showing {(skip + 1)}–{Math.min(skip + pageSize, filteredProducts.length)} of {filteredProducts.length}</span>
              <select aria-label="Products per page" className="page-size" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1) }}><option value="12">12 / page</option><option value="24">24 / page</option><option value="48">48 / page</option></select>
              <button aria-label="Previous page" className="page-button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={14} /></button>
              {[...Array(Math.min(totalPages, 5))].map((_, index) => { const number = firstPage + index; return <button key={number} className={`page-button ${currentPage === number ? 'active' : ''}`} onClick={() => setPage(number)}>{number}</button> })}
              <button aria-label="Next page" className="page-button" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}><ChevronRight size={14} /></button>
            </div>
          </div>
          <div className="mobile-products">
            {products.map((product) => (
              <div className="mobile-product-card" key={product.id}><img src={product.thumbnail} alt="" /><div className="mobile-product-copy"><strong>{product.title}</strong><span>{product.category} · ★ {product.rating}</span><b>{formatCurrency(product.price)}</b></div><ProductMenu product={product} open={openMenu === product.id} onToggle={() => setOpenMenu(openMenu === product.id ? null : product.id)} /></div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function ProductMenu({ product, open, onToggle }: { product: Product; open: boolean; onToggle: () => void }) {
  return (
    <div className="actions-wrap" onClick={(event) => event.stopPropagation()}>
      <button className="actions-button" onClick={onToggle} aria-label={`Actions for ${product.title}`}><MoreHorizontal size={18} /></button>
      {open && <div className="action-menu"><Link to={`/products/${product.id}`}><Eye size={14} /> View Product</Link><Link to={`/products/${product.id}/copilot`}><Bot size={14} /> Copilot</Link></div>}
    </div>
  )
}
