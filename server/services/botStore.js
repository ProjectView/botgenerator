import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { db } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const LEGACY_JSON = path.join(__dirname, '../data/bots.json')

const BOTS = db.collection('bots')

// Helper : convertit un document Firestore en objet JS
function docToBot(doc) {
  if (!doc.exists) return null
  const d = doc.data()
  return {
    id:            doc.id,
    name:          d.name          ?? '',
    client:        d.client        ?? '',
    status:        d.status        ?? 'draft',
    color:         d.color         ?? '#6366f1',
    avatar:        d.avatar        ?? '🤖',
    welcome:       d.welcome       ?? '',
    prompt:        d.prompt        ?? '',
    model:         d.model         ?? 'claude-sonnet',
    position:      d.position      ?? 'bottom-right',
    title:         d.title         ?? '',
    domains:       d.domains       ?? '',
    webhook:       d.webhook       ?? '',
    indexWebhook:  d.indexWebhook  ?? '',
    apiKey:        d.apiKey        ?? '',
    docs:          d.docs          ?? [],
    conversations: d.conversations ?? 0,
    messages:      d.messages      ?? 0,
    createdAt:     d.createdAt     ?? '',
    updatedAt:     d.updatedAt     ?? null,
  }
}

// Migration one-shot depuis bots.json (si la collection est vide et le fichier existe)
async function runMigration() {
  if (!fs.existsSync(LEGACY_JSON)) return
  try {
    const snap = await BOTS.limit(1).get()
    if (!snap.empty) return // déjà des données

    const legacy = JSON.parse(fs.readFileSync(LEGACY_JSON, 'utf-8'))
    const batch = db.batch()
    for (const bot of legacy) {
      const ref = BOTS.doc(bot.id)
      batch.set(ref, {
        name:          bot.name          ?? '',
        client:        bot.client        ?? '',
        status:        bot.status        ?? 'draft',
        color:         bot.color         ?? '#6366f1',
        avatar:        bot.avatar        ?? '🤖',
        welcome:       bot.welcome       ?? '',
        prompt:        bot.prompt        ?? '',
        model:         bot.model         ?? 'claude-sonnet',
        position:      bot.position      ?? 'bottom-right',
        title:         bot.title         ?? '',
        domains:       bot.domains       ?? '',
        webhook:       bot.webhook       ?? '',
        indexWebhook:  bot.indexWebhook  ?? '',
        apiKey:        bot.apiKey        ?? '',
        docs:          bot.docs          ?? [],
        conversations: bot.conversations ?? 0,
        messages:      bot.messages      ?? 0,
        createdAt:     bot.createdAt     ?? new Date().toISOString(),
        updatedAt:     bot.updatedAt     ?? null,
      })
    }
    await batch.commit()
    console.log(`[Firestore] Migration : ${legacy.length} bots importés depuis bots.json`)
  } catch (err) {
    console.error('[Firestore] Échec migration bots.json :', err.message)
  }
}

runMigration()

export const botStore = {
  async getAll() {
    const snap = await BOTS.orderBy('createdAt', 'desc').get()
    return snap.docs.map(docToBot)
  },

  async getById(id) {
    const doc = await BOTS.doc(id).get()
    return docToBot(doc)
  },

  async create(data) {
    const id = data.id || ('bot_' + Date.now())
    const bot = {
      name:          data.name          ?? '',
      client:        data.client        ?? '',
      status:        (data.prompt && data.model) ? 'active' : 'draft',
      color:         data.color         ?? '#6366f1',
      avatar:        data.avatar        ?? '🤖',
      welcome:       data.welcome       ?? '',
      prompt:        data.prompt        ?? '',
      model:         data.model         ?? 'claude-sonnet',
      position:      data.position      ?? 'bottom-right',
      title:         data.title         ?? '',
      domains:       data.domains       ?? '',
      webhook:       data.webhook       ?? '',
      indexWebhook:  data.indexWebhook  ?? '',
      apiKey:        data.apiKey        ?? '',
      docs:          [],
      conversations: 0,
      messages:      0,
      createdAt:     new Date().toISOString(),
      updatedAt:     null,
    }
    await BOTS.doc(id).set(bot)
    return { id, ...bot }
  },

  async update(id, data) {
    const ref  = BOTS.doc(id)
    const snap = await ref.get()
    if (!snap.exists) return null

    const allowed = ['name','client','status','color','avatar','welcome','prompt',
                     'model','position','title','domains','webhook','indexWebhook',
                     'apiKey','conversations','messages']
    const patch = { updatedAt: new Date().toISOString() }
    for (const key of allowed) {
      if (data[key] !== undefined) patch[key] = data[key]
    }
    await ref.update(patch)
    return docToBot(await ref.get())
  },

  async delete(id) {
    await BOTS.doc(id).delete()
  },

  async addDoc(botId, doc) {
    const ref  = BOTS.doc(botId)
    const snap = await ref.get()
    if (!snap.exists) return null
    const docs = snap.data().docs ?? []
    docs.push(doc)
    await ref.update({ docs, updatedAt: new Date().toISOString() })
    return docToBot(await ref.get())
  },

  async removeDoc(botId, docIndex) {
    const ref  = BOTS.doc(botId)
    const snap = await ref.get()
    if (!snap.exists) return null
    const docs = snap.data().docs ?? []
    docs.splice(docIndex, 1)
    await ref.update({ docs, updatedAt: new Date().toISOString() })
    return docToBot(await ref.get())
  },

  async incrementStats(botId) {
    const ref  = BOTS.doc(botId)
    const snap = await ref.get()
    if (!snap.exists) return
    const d = snap.data()
    await ref.update({
      conversations: (d.conversations ?? 0) + 1,
      messages:      (d.messages      ?? 0) + 1,
    })
  },
}
