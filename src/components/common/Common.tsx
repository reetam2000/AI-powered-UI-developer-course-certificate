import { AlertCircle, RefreshCw } from 'lucide-react'

export function LoadingState({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="loading-state">
      <div className="spinner" />
      <span>{text}</span>
    </div>
  )
}

export function ErrorState({ message, retry }: { message?: string; retry?: () => void }) {
  return (
    <div className="error-state">
      <AlertCircle size={24} />
      <strong>Something went wrong</strong>
      <p>{message || 'We could not load the data.'}</p>
      {retry && <button className="secondary-button" onClick={retry}><RefreshCw size={15} /> Try again</button>}
    </div>
  )
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">⌕</div>
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  )
}
