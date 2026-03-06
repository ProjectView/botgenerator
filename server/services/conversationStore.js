import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { v4 as uuidv4 } from 'uuid'
import { db } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const LEGACY_JSON = path.join(__dirname, '../data/conversations.json')

const CONVOS = db.collection('conversations')

// Migration one-shot depuis conversations.json
async function runMigration() {
  if (!fs.existsSync(LEGACY_JSON)) return
  try {
    const snap = await CONVOS.limit(1).get()
    if (!snap.empty) return // déjà des données

    const legacy = JSON.parse(fs.readFileSync(LEGACY_JSON, 'utf-8'))
    let count = 0
    for (const [botId, sessions] of Object.entries(legacy)) {
      for (const s of sessions) {
        await CONVOS.doc(s.id).set({
          botId,
          startedAt:  s.startedAt  ?? new Date().toISOString(),
          updatedAt:  s.updatedAt  ?? new Date().toISOString(),
          messages:   s.messages   ?? [],
        })
        count++
      }
    }
    console.log(`[Firestore] Migration : ${count} conversations importées depuis conversations.json`)
  } catch (err) {
    console.error('[Firestore] Échec migration conversations.json :', err.message)
  }
}

runMigration()

function docToSession(doc) {
  if (!doc.exists) return null
  const d = doc.data()
  return {
    id:        doc.id,
    botId:     d.botId     ?? '',
    startedAt: d.startedAt ?? '',
    updatedAt: d.updatedAt ?? '',
    messages:  d.messages  ?? [],
  }
}

export const conversationStore = {
  async getByBot(botId) {
    const snap = await CONVOS
      .where('botId', '==', botId)
      .orderBy('startedAt', 'desc')
      .get()
    return snap.docs.map(docToSession)
  },

  async getSession(botId, sessionId) {
    const doc = await CONVOS.doc(sessionId).get()
    if (!doc.exists || doc.data().botId !== botId) return null
    return docToSession(doc)
  },

  async upsertMessage(botId, sessionId, userMsg, assistantMsg) {
    const now = new Date().toISOString()
    const ref = CONVOS.doc(sessionId)
    const snap = await ref.get()

    if (!snap.exists) {
      await ref.set({
        botId,
        startedAt: now,
        updatedAt: now,
        messages:  [
          { role: 'user',      content: userMsg,       ts: now },
          { role: 'assistant', content: assistantMsg,  ts: now },
        ],
      })
    } else {
      const messages = snap.data().messages ?? []
      messages.push(
        { role: 'user',      content: userMsg,      ts: now },
        { role: 'assistant', content: assistantMsg, ts: now }
      )
      await ref.update({ messages, updatedAt: now })
    }

    return docToSession(await ref.get())
  },

  async getStats(botId) {
    const snap = await CONVOS.where('botId', '==', botId).get()
    let totalMessages = 0
    snap.docs.forEach(doc => {
      totalMessages += (doc.data().messages ?? []).length
    })
    return { conversations: snap.size, messages: totalMessages }
  },
}
