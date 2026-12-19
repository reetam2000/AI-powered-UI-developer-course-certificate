import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return <div className="not-found"><h1>404</h1><h2>Page not found</h2><p>The page you requested does not exist.</p><Link className="primary-button" to="/dashboard">Back to dashboard</Link></div>
}
