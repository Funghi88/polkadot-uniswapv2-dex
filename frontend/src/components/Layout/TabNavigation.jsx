import './TabNavigation.css'

export default function TabNavigation({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'swap', label: 'Swap', icon: '↔️' },
    { id: 'liquidity', label: 'Liquidity', icon: '💧' },
    { id: 'analytics', label: 'Analytics', icon: '📊' },
    { id: 'history', label: 'History', icon: '📜' },
  ]

  return (
    <nav className="tab-navigation">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`tab-button ${activeTab === tab.id ? 'tab-active' : ''}`}
          onClick={() => onTabChange(tab.id)}
        >
          <span className="tab-icon">{tab.icon}</span>
          <span className="tab-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
