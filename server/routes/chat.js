import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import { botStore } from '../services/botStore.js'
import { conversationStore } from '../services/conversationStore.js'
import { chat } from '../services/cagService.js'

const router = Router()

/**
 * POST /api/chat/:botId
 * Body: { message: string, sessionId?: string, history?: [{role, content}] }
 */
router.post('/:botId', async (req, res) => {
  try {
    const bot = await botStore.getById(req.params.botId)
    if (!bot) return res.status(404).json({ error: 'Bot introuvable' })

    const { message, sessionId: existingSession, history = [] } = req.body
    if (!message?.trim()) return res.status(400).json({ error: 'Message vide' })

    const sessionId = existingSession || uuidv4()

    const { text, cacheStats } = await chat({ bot, history, userMessage: message })

    await conversationStore.upsertMessage(bot.id, sessionId, message, text)

    await botStore.update(bot.id, {
      messages:      (bot.messages      || 0) + 2,
      conversations: history.length === 0
        ? (bot.conversations || 0) + 1
        : bot.conversations,
    })

    res.json({ sessionId, reply: text, cacheStats })
  } catch (err) {
    console.error('Chat error:', err)
    res.status(500).json({ error: err.message || 'Erreur serveur' })
  }
})

/**
 * GET /api/chat/:botId/conversations — liste les conversations
 */
router.get('/:botId/conversations', async (req, res) => {
  try {
    const convos = await conversationStore.getByBot(req.params.botId)
    res.json(convos)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

/**
 * GET /api/chat/:botId/conversations/:sessionId — détail d'une session
 */
router.get('/:botId/conversations/:sessionId', async (req, res) => {
  try {
    const session = await conversationStore.getSession(req.params.botId, req.params.sessionId)
    if (!session) return res.status(404).json({ error: 'Session introuvable' })
    res.json(session)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
