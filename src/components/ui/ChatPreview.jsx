import styles from './ChatPreview.module.css'

export function ChatPreview({ bot, height = 400 }) {
  const color = bot?.color || '#6366f1'
  const avatar = bot?.avatar || '🤖'
  const title = bot?.title || bot?.name || 'Chatbot'
  const welcome = bot?.welcome || 'Bonjour ! Comment puis-je vous aider ?'

  return (
    <div className={styles.container} style={{ height }}>
      <div className={styles.header} style={{ background: color }}>
        <div className={styles.avatar} style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
          {avatar}
        </div>
        <div>
          <div className={styles.name}>{title}</div>
          <div className={styles.status}>En ligne</div>
        </div>
      </div>
      <div className={styles.messages}>
        <div className={styles.msgBot}>{welcome}</div>
        <div className={styles.msgUser} style={{ background: color }}>
          Je voudrais des informations sur vos services
        </div>
        <div className={styles.msgBot}>
          Bien sûr ! Je serais ravi de vous renseigner. Quel sujet vous intéresse en particulier ?
        </div>
      </div>
      <div className={styles.inputBar}>
        <input type="text" placeholder="Tapez votre message..." disabled className={styles.input} />
        <button
          className={styles.sendBtn}
          style={{ background: color, color: 'white' }}
          disabled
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
