import { useState, useEffect, useRef } from 'react'
import { useApp } from '../../context/AppContext'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Tabs } from '../ui/Tabs'
import { ChatPreview } from '../ui/ChatPreview'
import { EmbedCode } from '../ui/EmbedCode'
import styles from './BotModal.module.css'

const PUBLIC_URL = import.meta.env.VITE_PUBLIC_URL || 'http://localhost:3001'

const COLOR_PRESETS = ['#6366f1', '#8b5cf6', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444']

const EMPTY_FORM = {
  name: '',
  client: '',
  welcome: '',
  prompt: '',
  webhook: '',
  indexWebhook: '',
  model: 'claude-sonnet',
  color: '#6366f1',
  position: 'bottom-right',
  avatar: '🤖',
  title: '',
  domains: '',
  apiKey: '',
}

export function BotModal() {
  const { modal, currentBot, closeModal, saveBot } = useApp()
  const isOpen = modal === 'create' || modal === 'edit'
  const isEdit = modal === 'edit'

  const [form, setForm] = useState(EMPTY_FORM)
  const [showApiKey, setShowApiKey] = useState(false)

  useEffect(() => {
    if (isOpen) {
      if (isEdit && currentBot) {
        setForm({
          name: currentBot.name,
          client: currentBot.client,
          welcome: currentBot.welcome,
          prompt: currentBot.prompt,
          webhook: currentBot.webhook,
          indexWebhook: currentBot.indexWebhook || '',
          model: currentBot.model,
          color: currentBot.color,
          position: currentBot.position,
          avatar: currentBot.avatar,
          title: currentBot.title,
          domains: currentBot.domains,
          apiKey: currentBot.apiKey || '',
        })
      } else {
        setForm(EMPTY_FORM)
      }
    }
  }, [isOpen, isEdit, currentBot])

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function handleSave() {
    if (!form.name.trim() || !form.client.trim()) {
      alert('Veuillez remplir le nom du chatbot et le client.')
      return
    }
    saveBot(form, isEdit ? 'edit' : 'create')
    closeModal()
  }

  const botId = isEdit && currentBot ? currentBot.id : 'NEW_BOT_ID'

  const embedSnippet = `<!-- BotForge Chatbot Widget -->
<script src="${PUBLIC_URL}/widget.js"><\/script>
<script>
  BotForge.init({
    botId: "${botId}",
    position: "${form.position}",
    color: "${form.color}"
  });
<\/script>`

  const iframeSnippet = `<iframe
  src="${PUBLIC_URL}/chat.html?botId=${botId}"
  style="position:fixed; bottom:20px; right:20px;
         width:380px; height:560px; border:none;
         border-radius:16px; z-index:9999;
         box-shadow: 0 8px 32px rgba(0,0,0,0.2);"
  allow="clipboard-write"
></iframe>`

  return (
    <Modal
      open={isOpen}
      onClose={closeModal}
      title={isEdit ? 'Modifier le chatbot' : 'Nouveau chatbot'}
      width={680}
      footer={
        <>
          <Button variant="secondary" onClick={closeModal}>Annuler</Button>
          <Button variant="primary" onClick={handleSave}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
              <path d="M17 21v-8H7v8" />
              <path d="M7 3v5h8" />
            </svg>
            {isEdit ? 'Sauvegarder' : 'Créer le chatbot'}
          </Button>
        </>
      }
    >
      <Tabs tabs={['Général', 'Apparence', 'RAG & Données', 'Intégration']}>
        {/* Tab 0 — Général */}
        <div>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Nom du chatbot</label>
              <input className={styles.input} type="text" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="ex: Assistant Solaire Pro" />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Client</label>
              <input className={styles.input} type="text" value={form.client} onChange={(e) => set('client', e.target.value)} placeholder="ex: Rhône Solaire Pro" />
            </div>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Message d'accueil</label>
            <textarea className={styles.textarea} value={form.welcome} onChange={(e) => set('welcome', e.target.value)} placeholder="Bonjour ! Comment puis-je vous aider ?" />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Instructions système (prompt)</label>
            <textarea className={styles.textarea} style={{ minHeight: 120 }} value={form.prompt} onChange={(e) => set('prompt', e.target.value)} placeholder="Tu es un assistant spécialisé en..." />
            <div className={styles.hint}>Ce prompt sera envoyé avec chaque requête au LLM via n8n</div>
          </div>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>URL Webhook n8n (Chat)</label>
              <input className={styles.input} type="text" value={form.webhook} onChange={(e) => set('webhook', e.target.value)} placeholder="https://n8n.srv.../webhook/chat-..." style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Modèle LLM</label>
              <select className={styles.select} value={form.model} onChange={(e) => set('model', e.target.value)}>
                <option value="claude-sonnet">Claude Sonnet 4</option>
                <option value="claude-haiku">Claude Haiku 4.5</option>
                <option value="gpt-4o">GPT-4o</option>
                <option value="gpt-4o-mini">GPT-4o Mini</option>
              </select>
            </div>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Clé API Anthropic</label>
            <div className={styles.apiKeyRow}>
              <input
                className={styles.input}
                type={showApiKey ? 'text' : 'password'}
                value={form.apiKey}
                onChange={(e) => set('apiKey', e.target.value)}
                placeholder="sk-ant-... (laissez vide pour utiliser la clé globale)"
                style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, flex: 1 }}
              />
              <button
                type="button"
                className={styles.toggleKeyBtn}
                onClick={() => setShowApiKey(v => !v)}
                title={showApiKey ? 'Masquer' : 'Afficher'}
              >
                {showApiKey ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            <div className={styles.hint}>
              Clé spécifique à ce bot · Laissez vide pour utiliser la clé globale du fichier <code>.env</code>
            </div>
          </div>
        </div>

        {/* Tab 1 — Apparence */}
        <div>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Couleur principale</label>
              <div className={styles.colorRow}>
                {COLOR_PRESETS.map((c) => (
                  <div
                    key={c}
                    className={[styles.colorSwatch, form.color === c ? styles.colorActive : ''].join(' ')}
                    style={{ background: c }}
                    onClick={() => set('color', c)}
                  />
                ))}
                <input
                  type="color"
                  className={styles.colorInput}
                  value={form.color}
                  onChange={(e) => set('color', e.target.value)}
                  title="Couleur personnalisée"
                />
              </div>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Position du widget</label>
              <select className={styles.select} value={form.position} onChange={(e) => set('position', e.target.value)}>
                <option value="bottom-right">Bas droite</option>
                <option value="bottom-left">Bas gauche</option>
              </select>
            </div>
          </div>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Icône / Avatar</label>
              <select className={styles.select} value={form.avatar} onChange={(e) => set('avatar', e.target.value)}>
                <option value="🤖">🤖 Robot</option>
                <option value="💬">💬 Bulle</option>
                <option value="☀️">☀️ Soleil</option>
                <option value="🏠">🏠 Maison</option>
                <option value="⚡">⚡ Éclair</option>
                <option value="🎯">🎯 Cible</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Titre affiché</label>
              <input className={styles.input} type="text" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="ex: Assistance en ligne" />
            </div>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label} style={{ marginBottom: 12 }}>Aperçu en direct</label>
            <ChatPreview bot={{ ...form, name: form.name || 'Mon chatbot', title: form.title || form.name || 'Mon chatbot' }} height={280} />
          </div>
        </div>

        {/* Tab 2 — RAG */}
        <div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Documents de référence</label>
            <div className={styles.hint} style={{ marginBottom: 12 }}>Ces documents seront indexés et utilisés pour le RAG via votre workflow n8n</div>
            <div className={styles.uploadZone}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28" style={{ color: 'var(--text-muted)' }}>
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <p className={styles.uploadText}>Glissez vos fichiers ici ou cliquez pour uploader</p>
              <p className={styles.hint}>PDF, TXT, CSV, JSON, DOCX — max 10MB par fichier</p>
            </div>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>URL Webhook Indexation (n8n)</label>
            <input
              className={styles.input}
              type="text"
              value={form.indexWebhook}
              onChange={(e) => set('indexWebhook', e.target.value)}
              placeholder="https://n8n.srv.../webhook/index-..."
              style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}
            />
            <div className={styles.hint}>Webhook appelé automatiquement lors de l'upload d'un document</div>
          </div>
        </div>

        {/* Tab 3 — Intégration */}
        <div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Code iframe à fournir au client</label>
            <div className={styles.hint} style={{ marginBottom: 12 }}>Copiez ce code et intégrez-le dans le site de votre client</div>
            <EmbedCode code={embedSnippet} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Ou via iframe directe</label>
            <EmbedCode code={iframeSnippet} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Domaines autorisés</label>
            <input className={styles.input} type="text" value={form.domains} onChange={(e) => set('domains', e.target.value)} placeholder="exemple.fr, www.exemple.fr" />
            <div className={styles.hint}>Séparez les domaines par des virgules. Laissez vide pour autoriser tous les domaines.</div>
          </div>
        </div>
      </Tabs>
    </Modal>
  )
}
