import { useApp } from '../../context/AppContext'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { EmbedCode } from '../ui/EmbedCode'

const PUBLIC_URL = import.meta.env.VITE_PUBLIC_URL || 'http://localhost:3001'

export function EmbedModal() {
  const { modal, currentBot, closeModal } = useApp()
  const isOpen = modal === 'embed'

  if (!currentBot) return null

  const embedSnippet = `<!-- BotForge Chatbot Widget -->
<script src="${PUBLIC_URL}/widget.js"><\/script>
<script>
  BotForge.init({
    botId: "${currentBot.id}",
    position: "${currentBot.position}",
    color: "${currentBot.color}"
  });
<\/script>`

  const iframeSnippet = `<iframe
  src="${PUBLIC_URL}/chat.html?botId=${currentBot.id}"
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
      title="Code d'intégration"
      width={540}
      footer={<Button variant="secondary" onClick={closeModal}>Fermer</Button>}
    >
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
          Snippet JavaScript (recommandé)
        </label>
        <EmbedCode code={embedSnippet} />
      </div>
      <div>
        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
          iframe
        </label>
        <EmbedCode code={iframeSnippet} />
      </div>
    </Modal>
  )
}
