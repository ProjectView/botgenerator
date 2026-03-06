import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { api } from '../api/client'
import styles from './ConversationsView.module.css'

export function ConversationsView() {
  const { currentBot, openDetail, goToDashboard } = useApp()
  const [conversations, setConversations] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!currentBot) return
    setLoading(true)
    api.chat.conversations(currentBot.id)
      .then(data => {
        setConversations(data)
        if (data.length > 0) setSelected(data[0])
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [currentBot?.id])

  if (!currentBot) return null

  function formatDate(iso) {
    return new Date(iso).toLocaleString('fr-FR', {
      day: '2-digit', month: '2-digit', year: '2-digit',
      hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <>
      {/* Topbar */}
      <div className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <button className={styles.backBtn} onClick={() => openDetail(currentBot.id)} type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className={styles.pageTitle}>Conversations</h1>
            <div className={styles.pageSubtitle}>{currentBot.name} · {currentBot.client}</div>
          </div>
        </div>
        <div className={styles.stats}>
          <div className={styles.statPill}>{conversations.length} sessions</div>
          <div className={styles.statPill}>
            {conversations.reduce((s, c) => s + c.messages.length, 0)} messages
          </div>
        </div>
      </div>

      <div className={styles.content}>
        {loading ? (
          <div className={styles.empty}>
            <div className={styles.spinner} />
            Chargement des conversations...
          </div>
        ) : conversations.length === 0 ? (
          <div className={styles.empty}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48" style={{ color: 'var(--text-muted)', marginBottom: 12 }}>
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            <p>Aucune conversation pour ce bot</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              Testez votre bot depuis la page de détail pour voir les conversations apparaître ici
            </p>
          </div>
        ) : (
          <div className={styles.grid}>
            {/* Liste des sessions */}
            <div className={styles.sessionList}>
              {conversations.map(conv => (
                <div
                  key={conv.id}
                  className={[styles.sessionItem, selected?.id === conv.id ? styles.sessionActive : ''].join(' ')}
                  onClick={() => setSelected(conv)}
                >
                  <div className={styles.sessionIcon}>💬</div>
                  <div className={styles.sessionInfo}>
                    <div className={styles.sessionId}>
                      Session #{conv.id.slice(-6)}
                    </div>
                    <div className={styles.sessionMeta}>
                      {conv.messages.length} messages · {formatDate(conv.startedAt)}
                    </div>
                    {conv.messages[0] && (
                      <div className={styles.sessionPreview}>
                        {conv.messages[0].content.slice(0, 60)}...
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Détail session */}
            <div className={styles.sessionDetail}>
              {selected ? (
                <>
                  <div className={styles.sessionDetailHeader}>
                    <span>Session #{selected.id.slice(-6)}</span>
                    <span className={styles.sessionDate}>{formatDate(selected.startedAt)}</span>
                  </div>
                  <div className={styles.messageList}>
                    {selected.messages.map((msg, i) => (
                      <div key={i} className={[styles.message, msg.role === 'user' ? styles.msgUser : styles.msgBot].join(' ')}>
                        <div className={styles.msgRole}>
                          {msg.role === 'user' ? '👤 Utilisateur' : `🤖 ${currentBot.name}`}
                        </div>
                        <div
                          className={styles.msgBubble}
                          style={msg.role === 'user' ? { background: `${currentBot.color}20`, borderColor: `${currentBot.color}40` } : {}}
                        >
                          {msg.content}
                        </div>
                        <div className={styles.msgTime}>{formatDate(msg.ts)}</div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className={styles.empty}>Sélectionnez une session</div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
