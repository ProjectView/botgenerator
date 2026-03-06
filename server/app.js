import dotenv from 'dotenv'
dotenv.config({ override: true })

import express from 'express'
import cors from 'cors'
import botsRouter from './routes/bots.js'
import chatRouter from './routes/chat.js'

const app = express()

// CORS ouvert — le widget est embarqué sur des sites clients arbitraires
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '10mb' }))

// Routes API
app.use('/api/bots', botsRouter)
app.use('/api/chat', chatRouter)

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    anthropicKey: !!process.env.ANTHROPIC_API_KEY,
    timestamp: new Date().toISOString(),
  })
})

export default app
