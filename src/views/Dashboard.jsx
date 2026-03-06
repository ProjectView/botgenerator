import { useApp } from '../context/AppContext'
import { Button } from '../components/ui/Button'
import styles from './Dashboard.module.css'

const STATUS_LABEL = { active: 'Actif', draft: 'Brouillon', inactive: 'Inactif' }

export function Dashboard() {
  const { chatbots, activeBots, totalDocs, openDetail, openModal } = useApp()

  return (
    <>
      {/* Topbar */}
      <div className={styles.topbar}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
        <div className={styles.topbarActions}>
          <Button variant="primary" onClick={() => openModal('create')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Nouveau chatbot
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Stats */}
        <div className={styles.statsGrid}>
          <div className={`${styles.statCard} animate-in delay-1`}>
            <div className={styles.statLabel}>Chatbots actifs</div>
            <div className={styles.statValue}>{activeBots}</div>
            <div className={`${styles.statChange} ${styles.up}`}>En ligne</div>
          </div>
          <div className={`${styles.statCard} animate-in delay-2`}>
            <div className={styles.statLabel}>Conversations ce mois</div>
            <div className={styles.statValue}>1 247</div>
            <div className={`${styles.statChange} ${styles.up}`}>+18% vs mois dernier</div>
          </div>
          <div className={`${styles.statCard} animate-in delay-3`}>
            <div className={styles.statLabel}>Messages traités</div>
            <div className={styles.statValue}>8 432</div>
            <div className={`${styles.statChange} ${styles.up}`}>+23%</div>
          </div>
          <div className={`${styles.statCard} animate-in delay-4`}>
            <div className={styles.statLabel}>Documents indexés</div>
            <div className={styles.statValue}>{totalDocs}</div>
            <div className={styles.statChange}>Total</div>
          </div>
        </div>

        {/* Chatbot grid */}
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Mes chatbots</h2>
        </div>
        <div className={styles.chatbotGrid}>
          {chatbots.map((bot, i) => (
            <div
              key={bot.id}
              className={`${styles.chatbotCard} animate-in delay-${Math.min(i + 1, 5)}`}
              onClick={() => openDetail(bot.id)}
            >
              <div className={styles.cardHeader}>
                <div
                  className={styles.botIcon}
                  style={{ background: `${bot.color}20`, color: bot.color }}
                >
                  {bot.avatar}
                </div>
                <div className={`${styles.statusBadge} ${styles[`status_${bot.status}`]}`}>
                  <span className={styles.statusDot} />
                  {STATUS_LABEL[bot.status]}
                </div>
              </div>
              <div className={styles.botName}>{bot.name}</div>
              <div className={styles.botClient}>{bot.client}</div>
              <div className={styles.botMeta}>
                <div className={styles.metaItem}>
                  <strong>{bot.conversations}</strong> conversations
                </div>
                <div className={styles.metaItem}>
                  <strong>{bot.messages}</strong> messages
                </div>
                <div className={styles.metaItem}>
                  <strong>{bot.docs.length}</strong> docs
                </div>
              </div>
            </div>
          ))}
          {/* New bot card */}
          <div
            className={`${styles.chatbotCard} ${styles.newCard} animate-in delay-${Math.min(chatbots.length + 1, 5)}`}
            onClick={() => openModal('create')}
          >
            <div className={styles.plusCircle}>+</div>
            <div className={styles.newCardLabel}>Nouveau chatbot</div>
          </div>
        </div>
      </div>
    </>
  )
}
