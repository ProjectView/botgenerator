import { useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { Button } from '../components/ui/Button'
import { ChatLive } from '../components/ui/ChatLive'
import styles from './DetailView.module.css'

const DOC_ICONS = { pdf: '📄', csv: '📊', txt: '📝', json: '🔧', docx: '📃', md: '📝' }

export function DetailView() {
  const { currentBot, goToDashboard, openModal, removeDoc, uploadDoc, openConversations } = useApp()
  const fileInputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState(null)

  if (!currentBot) return null

  async function handleFiles(files) {
    setUploadError(null)
    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        await uploadDoc(currentBot.id, file)
      }
    } catch (e) {
      setUploadError(e.message)
    } finally {
      setUploading(false)
    }
  }

  function onDrop(e) {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }

  return (
    <>
      {/* Topbar */}
      <div className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <button className={styles.backBtn} onClick={goToDashboard} type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className={styles.pageTitle}>{currentBot.name}</h1>
            <div className={styles.pageSubtitle}>{currentBot.client}</div>
          </div>
        </div>
        <div className={styles.topbarActions}>
          <Button variant="secondary" size="sm" onClick={() => openConversations(currentBot.id)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            Conversations
          </Button>
          <Button variant="secondary" size="sm" onClick={() => openModal('embed')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 18l6-6-6-6" />
              <path d="M8 6l-6 6 6 6" />
            </svg>
            Code d'embed
          </Button>
          <Button variant="primary" size="sm" onClick={() => openModal('edit')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Modifier
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className={styles.content}>
        <div className={styles.grid}>
          {/* Left column */}
          <div className={styles.leftCol}>

            {/* CAG Info banner */}
            <div className={styles.cagBanner}>
              <span className={styles.cagIcon}>⚡</span>
              <div>
                <strong>CAG actif</strong> — Cache-Augmented Generation avec {currentBot.model || 'Claude'}
                <div className={styles.cagSub}>
                  {currentBot.docs?.length
                    ? `${currentBot.docs.length} document${currentBot.docs.length > 1 ? 's' : ''} injecté${currentBot.docs.length > 1 ? 's' : ''} dans le contexte · Prompt caching Anthropic activé`
                    : 'Ajoutez des documents pour enrichir le contexte du bot'}
                </div>
              </div>
            </div>

            {/* Documents panel */}
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <path d="M14 2v6h6" />
                  </svg>
                  Base de connaissance (CAG)
                </h3>
                <button
                  className={styles.addDocBtn}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  type="button"
                >
                  {uploading ? '...' : '+ Ajouter'}
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.csv,.json,.docx,.md"
                multiple
                style={{ display: 'none' }}
                onChange={e => handleFiles(e.target.files)}
              />

              {uploadError && (
                <div className={styles.uploadError}>⚠️ {uploadError}</div>
              )}

              {currentBot.docs?.length === 0 ? (
                <p className={styles.emptyDocs}>Aucun document — le bot répond uniquement avec son prompt système</p>
              ) : (
                <div className={styles.docList}>
                  {currentBot.docs.map((doc, i) => (
                    <div key={i} className={styles.docItem}>
                      <div className={styles.docIcon}>{DOC_ICONS[doc.type] || '📄'}</div>
                      <div className={styles.docInfo}>
                        <div className={styles.docName}>{doc.name}</div>
                        <div className={styles.docSize}>
                          {doc.size}
                          {doc.content && (
                            <span className={styles.docTokens}>
                              · ~{Math.round(doc.content.length / 4).toLocaleString()} tokens
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        className={styles.docRemove}
                        onClick={() => removeDoc(currentBot.id, i)}
                        title="Supprimer"
                        type="button"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Drop zone */}
              <div
                className={[styles.uploadZone, uploading ? styles.uploadZoneLoading : ''].join(' ')}
                onDrop={onDrop}
                onDragOver={e => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? (
                  <>
                    <div className={styles.spinner} />
                    <p>Analyse en cours...</p>
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24" style={{ color: 'var(--text-muted)' }}>
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <p>Glissez vos fichiers ici ou cliquez</p>
                    <p className={styles.uploadHint}>PDF, TXT, CSV, JSON, DOCX — max 10MB</p>
                  </>
                )}
              </div>
            </div>

            {/* Prompt panel */}
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 9l3-3 3 3" />
                  <path d="M12 6v12" />
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                </svg>
                Prompt système
              </h3>
              <div className={styles.promptPreview}>
                {currentBot.prompt || <em style={{ color: 'var(--text-muted)' }}>Aucun prompt configuré</em>}
              </div>
            </div>
          </div>

          {/* Right column — Chat live */}
          <div className={styles.rightCol}>
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
                Test en direct
                <span className={styles.liveBadge}>LIVE</span>
              </h3>
              <ChatLive bot={currentBot} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
