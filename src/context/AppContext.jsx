import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../api/client'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [chatbots, setChatbots] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentView, setCurrentView] = useState('dashboard') // 'dashboard' | 'detail' | 'conversations'
  const [currentBot, setCurrentBot] = useState(null)
  const [modal, setModal] = useState(null) // null | 'create' | 'edit' | 'embed'

  // Charge les bots depuis l'API au démarrage
  const fetchBots = useCallback(async () => {
    try {
      const bots = await api.bots.list()
      setChatbots(bots)
    } catch (e) {
      console.error('Erreur chargement bots:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchBots() }, [fetchBots])

  // Navigation
  function openDetail(botId) {
    const bot = chatbots.find(b => b.id === botId)
    if (!bot) return
    setCurrentBot(bot)
    setCurrentView('detail')
  }

  function openConversations(botId) {
    const bot = chatbots.find(b => b.id === botId)
    if (!bot) return
    setCurrentBot(bot)
    setCurrentView('conversations')
  }

  function goToDashboard() {
    setCurrentView('dashboard')
    setCurrentBot(null)
  }

  // Modals
  function openModal(mode) { setModal(mode) }
  function closeModal() { setModal(null) }

  // CRUD Bots
  async function saveBot(botData, mode) {
    try {
      let updated
      if (mode === 'edit' && currentBot) {
        updated = await api.bots.update(currentBot.id, botData)
        setChatbots(prev => prev.map(b => b.id === updated.id ? updated : b))
        setCurrentBot(updated)
      } else {
        updated = await api.bots.create(botData)
        setChatbots(prev => [...prev, updated])
      }
      return updated
    } catch (e) {
      console.error('Erreur sauvegarde bot:', e)
      throw e
    }
  }

  async function deleteBot(botId) {
    await api.bots.delete(botId)
    setChatbots(prev => prev.filter(b => b.id !== botId))
    if (currentBot?.id === botId) goToDashboard()
  }

  // Documents
  async function uploadDoc(botId, file) {
    const updated = await api.bots.uploadDoc(botId, file)
    setChatbots(prev => prev.map(b => b.id === botId ? updated : b))
    if (currentBot?.id === botId) setCurrentBot(updated)
    return updated
  }

  async function removeDoc(botId, docIndex) {
    const updated = await api.bots.deleteDoc(botId, docIndex)
    setChatbots(prev => prev.map(b => b.id === botId ? updated : b))
    if (currentBot?.id === botId) setCurrentBot(updated)
  }

  // Computed
  const activeBots = chatbots.filter(b => b.status === 'active').length
  const totalDocs = chatbots.reduce((sum, b) => sum + (b.docs?.length || 0), 0)

  return (
    <AppContext.Provider value={{
      chatbots,
      loading,
      currentView,
      currentBot,
      modal,
      activeBots,
      totalDocs,
      openDetail,
      openConversations,
      goToDashboard,
      openModal,
      closeModal,
      saveBot,
      deleteBot,
      uploadDoc,
      removeDoc,
      fetchBots,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
