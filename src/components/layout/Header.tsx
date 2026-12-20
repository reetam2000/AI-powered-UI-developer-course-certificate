import { Bell, ChevronLeft, ChevronRight, Menu, Search } from 'lucide-react'
import { useLocation } from 'react-router-dom'

export function Header({ collapsed, onToggleSidebar, onMobileMenu }: { collapsed: boolean; onToggleSidebar: () => void; onMobileMenu: () => void }) {
  const location = useLocation()
  const parts = location.pathname.split('/').filter(Boolean)
  const label = parts[0] ? parts[0][0].toUpperCase() + parts[0].slice(1) : 'Dashboard'

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="mobile-menu" onClick={onMobileMenu} aria-label="Open navigation"><Menu size={20} /></button>
        <button className="collapse-button" onClick={onToggleSidebar} aria-label="Collapse sidebar">
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
        <div className="breadcrumb"><span>ProductIQ</span><b>/</b><strong>{label === 'Products' && parts.length > 1 ? 'Product details' : label}</strong></div>
      </div>
      <div className="topbar-actions">
        <label className="global-search">
          <Search size={16} />
          <input placeholder="Search workspace" aria-label="Search workspace" />
          <kbd>⌘ K</kbd>
        </label>
        <button className="icon-button" aria-label="Notifications"><Bell size={19} /><i /></button>
        <button className="profile-button"><span className="avatar small">RG</span><span className="profile-name">Reetam Guria</span></button>
      </div>
    </header>
  )
}
