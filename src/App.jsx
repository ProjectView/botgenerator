import { AppProvider, useApp } from './context/AppContext'
import { Sidebar } from './components/layout/Sidebar'
import { Dashboard } from './views/Dashboard'
import { DetailView } from './views/DetailView'
import { ConversationsView } from './views/ConversationsView'
import { BotModal } from './components/modals/BotModal'
import { EmbedModal } from './components/modals/EmbedModal'
import styles from './App.module.css'

function AppContent() {
  const { currentView, loading } = useApp()

  if (loading) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingLogo}>⚡</div>
        <div className={styles.loadingSpinner} />
        <div className={styles.loadingText}>Chargement de BotForge...</div>
      </div>
    )
  }

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'detail' && <DetailView />}
        {currentView === 'conversations' && <ConversationsView />}
      </main>
      <BotModal />
      <EmbedModal />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
