import { Bot, Boxes, LayoutDashboard, Settings, Tags, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const items = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'All Products', to: '/products', icon: Boxes },
  { label: 'Categories', to: '/categories', icon: Tags },
  { label: 'AI Copilot', to: '/copilot', icon: Bot },
  { label: 'Settings', to: '/settings', icon: Settings },
]

export function Sidebar({ collapsed, mobileOpen, onMobileClose }: { collapsed: boolean; mobileOpen: boolean; onMobileClose: () => void }) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><span>PI</span></div>
        {!collapsed && <div className="brand-name">Product<span>IQ</span></div>}
        <button className="mobile-close" onClick={onMobileClose} aria-label="Close navigation"><X size={18} /></button>
      </div>
      <nav className="side-nav">
        <div className="nav-label">{!collapsed && 'Workspace'}</div>
        {items.map(({ label, to, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={onMobileClose}>
            <Icon size={19} strokeWidth={1.8} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-user">
        <div className="avatar">RG</div>
        {!collapsed && (
          <div className="user-copy">
            <strong>Reetam Guria</strong>
            <span>Product Manager</span>
          </div>
        )}
      </div>
    </aside>
  )
}
