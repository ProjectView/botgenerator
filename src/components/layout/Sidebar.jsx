import { useApp } from '../../context/AppContext'
import styles from './Sidebar.module.css'

const navItems = [
  {
    label: 'Dashboard',
    view: 'dashboard',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    label: 'Chatbots',
    view: 'chatbots',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
  },
  {
    label: 'Documents',
    view: null,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <path d="M14 2v6h6" />
      </svg>
    ),
  },
]

const configItems = [
  {
    label: 'Webhooks n8n',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
  {
    label: 'Paramètres',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
      </svg>
    ),
  },
]

export function Sidebar() {
  const { currentView, goToDashboard, openDetail } = useApp()

  function handleNav(view) {
    if (view === 'dashboard' || view === 'chatbots') {
      goToDashboard()
    }
  }

  const activeView = currentView === 'detail' ? null : currentView

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>⚡</div>
        <span className={styles.logoText}>BotForge</span>
      </div>

      <div className={styles.navSection}>Principal</div>
      {navItems.map((item) => (
        <div
          key={item.label}
          className={[styles.navItem, activeView === item.view ? styles.active : ''].join(' ')}
          onClick={() => item.view && handleNav(item.view)}
        >
          {item.icon}
          {item.label}
        </div>
      ))}

      <div className={styles.navSection}>Configuration</div>
      {configItems.map((item) => (
        <div key={item.label} className={styles.navItem}>
          {item.icon}
          {item.label}
        </div>
      ))}

      <div className={styles.footer}>
        <div className={styles.userAvatar}>A</div>
        <div>
          <div className={styles.userName}>Adelin</div>
          <div className={styles.userRole}>Admin</div>
        </div>
      </div>
    </aside>
  )
}
