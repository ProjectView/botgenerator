// Point d'entrée local uniquement (dev)
// En production Netlify, c'est netlify/functions/api.mjs qui est utilisé
import dotenv from 'dotenv'
dotenv.config({ override: true })

import app from './app.js'
import path from 'path'
import { fileURLToPath } from 'url'
import express from 'express'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 3001

// En dev local, on sert aussi les fichiers statiques depuis public/
app.use(express.static(path.join(__dirname, '../public')))

app.listen(PORT, () => {
  console.log(`\n🚀 BotForge API démarrée sur http://localhost:${PORT}`)
  console.log(`🤖 Claude CAG actif — Prompt caching activé`)
  console.log(`🔑 Clé Anthropic : ${process.env.ANTHROPIC_API_KEY ? '✓ configurée' : '✗ manquante !'}`)
})
