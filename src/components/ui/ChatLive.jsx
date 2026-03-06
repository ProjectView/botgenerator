import { useState, useRef, useEffect } from 'react'
import { api } from '../../api/client'
import styles from './ChatLive.module.css'

export function ChatLive({ bot }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: bot?.welcome || 'Bonjour ! Comment puis-je vous aider ?' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [cacheStats, setCacheStats] = useState(null)
  const bottomRef = useRef(null)

  // Reset si on change de bot
  useEffect(() => {
    setMessages([{ role: 'assistant', content: bot?.welcome || 'Bonjour ! Comment puis-je vous aider ?' }])
    setSessionId(null)
    setCacheStats(null)
    setInput('')
  }, [bot?.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function send() {
    const text = input.trim()
    if (!text || loading) return

    // Historique sans le message de bienvenue initial
    const history = messages
      .slice(1)
      .map(m => ({ role: m.role, content: m.content }))

    setMessages(prev => [...prev, { role: 'user', content: text }])
    setInput('')
    setLoading(true)

    try {
      const res = await api.chat.send(bot.id, {
        message: text,
        sessionId,
        history,
      })
      setSessionId(res.sessionId)
      setCacheStats(res.cacheStats)
      setMessages(prev => [...prev, { role: 'assistant', content: res.reply }])
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Erreur : ${err.message}`,
        error: true,
      }])
    } finally {
      setLoading(false)
    }
  }

  function onKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const color = bot?.color || '#6366f1'

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header} style={{ background: color }}>
        <div className={styles.avatar} style={{ background: 'rgba(255,255,255,0.2)' }}>
          {bot?.avatar || '🤖'}
        </div>
        <div>
          <div className={styles.name}>{bot?.title || bot?.name || 'Chatbot'}</div>
          <div className={styles.status}>
            {loading ? 'En train d\'écrire...' : 'En ligne'}
          </div>
        </div>
        {cacheStats && (
          <div className={styles.cacheBadge} title="Tokens économisés grâce au prompt caching">
            ⚡ Cache: -{Math.round((cacheStats.cacheReadTokens / (cacheStats.inputTokens || 1)) * 100)}%
          </div>
        )}
      </div>

      {/* Messages */}
      <div className={styles.messages}>
        {messages.map((m, i) => (
          <div
            key={i}
            className={[
              styles.msg,
              m.role === 'user' ? styles.msgUser : styles.msgBot,
              m.error ? styles.msgError : '',
            ].join(' ')}
            style={m.role === 'user' ? { background: color } : {}}
          >
            {m.content}
          </div>
        ))}
        {loading && (
          <div className={styles.typingIndicator}>
            <span /><span /><span />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className={styles.inputBar}>
        <textarea
          className={styles.input}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder="Tapez votre message... (Entrée pour envoyer)"
          rows={1}
          disabled={loading}
        />
        <button
          className={styles.sendBtn}
          style={{ background: color }}
          onClick={send}
          disabled={loading || !input.trim()}
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
  )
}
