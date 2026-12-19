import { useMemo, useState } from 'react'
import { Bot, Search, Send, Trash2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { useProduct, useProducts } from '../hooks/useProducts'
import { sendMessage } from '../services/copilotService'
import type { CopilotMessage } from '../types/copilot'
import { ErrorState, LoadingState } from '../components/common/Common'

const suggested = [
  'What are the key features of this product?',
  'Is this product worth buying?',
  'What are its advantages and disadvantages?',
  'Explain the product specifications.',
  'Is this product currently in stock?',
  'Summarize customer reviews.',
  'What should I know before purchasing?',
]

export function CopilotPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [conversations, setConversations] = useState<Record<number, CopilotMessage[]>>({})
  const productQuery = useProduct(Number(id))
  const catalogQuery = useProducts(100, 0)

  const product = productQuery.data
  const history = product ? conversations[product.id] ?? [] : []

  const catalog = useMemo(() => catalogQuery.data?.products.filter((item) =>
    `${item.title} ${item.category}`.toLowerCase().includes(search.toLowerCase())
  ) ?? [], [catalogQuery.data, search])

  async function submit(message = input) {
    if (!product || !message.trim() || loading) return
    const text = message.trim()
    setInput('')
    const userMessage: CopilotMessage = { id: crypto.randomUUID(), role: 'user', content: text, createdAt: Date.now() }
    setConversations((current) => ({ ...current, [product.id]: [...(current[product.id] ?? []), userMessage] }))
    setLoading(true)
    try {
      const response = await sendMessage(product, [...history, userMessage], text)
      const assistantMessage: CopilotMessage = { id: crypto.randomUUID(), role: 'assistant', content: response, createdAt: Date.now() }
      setConversations((current) => ({ ...current, [product.id]: [...(current[product.id] ?? []), assistantMessage] }))
    } finally {
      setLoading(false)
    }
  }

  if (!id) return (
    <div>
      <div className="page-heading"><div><h1>AI Copilot</h1><p>Choose a product to start a context-aware conversation.</p></div></div>
      <div className="landing-grid">
        <div className="landing-card welcome-card"><div className="landing-icon"><Bot size={23} /></div><h1>Welcome to ProductIQ Copilot</h1><p>I can help you understand product specifications, compare purchase considerations, and summarize customer feedback using the selected product's live catalog data.</p><div className="context-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search for a product" /></div><div className="landing-products">{catalog.slice(0, 6).map((item) => <button className="landing-product" key={item.id} onClick={() => navigate(`/products/${item.id}/copilot`)}><img src={item.thumbnail} alt="" /><div><strong>{item.title}</strong><span>{item.category}</span></div><Send size={14} /></button>)}</div></div>
        <div className="landing-card"><div className="card-head"><h2>Suggested questions</h2></div>{suggested.map((item) => <button className="landing-suggestion" key={item} onClick={() => navigate('/products')}>{item}</button>)}</div>
      </div>
    </div>
  )

  if (productQuery.isLoading) return <LoadingState text="Preparing product context..." />
  if (productQuery.error) return <ErrorState message={(productQuery.error as Error).message} retry={() => productQuery.refetch()} />
  if (!product) return <ErrorState message="Product not found." />

  return (
    <div className="copilot-layout">
      <aside className="context-card">
        <div className="context-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a product" /></div>
        <div className="context-list">{catalog.slice(0, 12).map((item) => <button className={`context-product ${item.id === product.id ? 'active' : ''}`} key={item.id} onClick={() => navigate(`/products/${item.id}/copilot`)}><img src={item.thumbnail} alt="" /><div><strong>{item.title}</strong><span>{item.category}</span></div></button>)}</div>
      </aside>
      <section className="chat-card">
        <div className="chat-head"><img src={product.thumbnail} alt="" /><div><strong>{product.title}</strong><span>● Live demo context</span></div><button onClick={() => setConversations((current) => ({ ...current, [product.id]: [] }))}><Trash2 size={13} /> Clear</button></div>
        <div className="chat-messages">
          {history.length === 0 && <div className="chat-welcome"><Bot size={20} /><strong>How can I help with {product.title}?</strong><p>Demo responses are generated from the selected product's catalog context.</p></div>}
          {history.map((message) => <div className={`message-row ${message.role}`} key={message.id}><div className="message">{message.content}</div></div>)}
          {loading && <div className="message-row assistant"><div className="message typing"><i /><i /><i /></div></div>}
        </div>
        <div className="suggestions">{suggested.map((item) => <button className="suggestion-chip" key={item} onClick={() => submit(item)}>{item}</button>)}</div>
        <div className="chat-input-wrap"><div className="demo-label"><i /> Demo AI mode — no live model connected</div><form className="chat-input" onSubmit={(event) => { event.preventDefault(); submit() }}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder={`Ask about ${product.title}`} /><button type="submit" aria-label="Send message"><Send size={16} /></button></form></div>
      </section>
    </div>
  )
}
