export function SettingsPage() {
  return (
    <div>
      <div className="page-heading"><div><h1>Settings</h1><p>Manage workspace preferences.</p></div></div>
      <div className="settings-grid">
        <div className="settings-card"><h2>Appearance</h2><div className="setting-row"><div><strong>Theme</strong><span>Light theme is currently active.</span></div><button className="secondary-button">Light</button></div></div>
        <div className="settings-card"><h2>Workspace</h2><div className="setting-row"><div><strong>ProductIQ</strong><span>Frontend demo workspace</span></div><button className="secondary-button">Manage</button></div></div>
        <div className="settings-card"><h2>AI Copilot</h2><div className="setting-row"><div><strong>Response mode</strong><span>Demo responses using product context.</span></div><button className="secondary-button">Demo</button></div></div>
      </div>
    </div>
  )
}
