import { Router } from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { botStore } from '../services/botStore.js'
import { parseDocument } from '../services/documentParser.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
// /tmp est le seul répertoire writable en environnement serverless (Netlify Functions)
// En dev local, on utilise server/data/uploads pour la persistance
const UPLOADS_DIR = process.env.NETLIFY ? '/tmp' : path.join(__dirname, '../data/uploads')
if (!process.env.NETLIFY) fs.mkdirSync(UPLOADS_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9)
    cb(null, unique + path.extname(file.originalname))
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.txt', '.csv', '.json', '.docx', '.md']
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, allowed.includes(ext))
  },
})

const router = Router()

// GET /api/bots — liste tous les bots
router.get('/', async (req, res) => {
  try {
    res.json(await botStore.getAll())
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/bots/:id — détail d'un bot
router.get('/:id', async (req, res) => {
  try {
    const bot = await botStore.getById(req.params.id)
    if (!bot) return res.status(404).json({ error: 'Bot introuvable' })
    res.json(bot)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/bots — créer un bot
router.post('/', async (req, res) => {
  try {
    const bot = await botStore.create(req.body)
    res.status(201).json(bot)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/bots/:id — modifier un bot
router.put('/:id', async (req, res) => {
  try {
    const bot = await botStore.update(req.params.id, req.body)
    if (!bot) return res.status(404).json({ error: 'Bot introuvable' })
    res.json(bot)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/bots/:id — supprimer un bot
router.delete('/:id', async (req, res) => {
  try {
    await botStore.delete(req.params.id)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/bots/:id/documents — upload d'un document
router.post('/:id/documents', upload.single('file'), async (req, res) => {
  try {
    const bot = await botStore.getById(req.params.id)
    if (!bot) return res.status(404).json({ error: 'Bot introuvable' })
    if (!req.file) return res.status(400).json({ error: 'Aucun fichier reçu' })

    const content = await parseDocument(req.file.path, req.file.originalname)
    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '')
    const sizeKB = req.file.size
    const sizeLabel =
      sizeKB > 1024 * 1024
        ? `${(sizeKB / 1024 / 1024).toFixed(1)} MB`
        : `${Math.round(sizeKB / 1024)} KB`

    const doc = {
      name:       req.file.originalname,
      size:       sizeLabel,
      type:       ext,
      filePath:   req.file.path,
      content,
      uploadedAt: new Date().toISOString(),
    }

    const updatedBot = await botStore.addDoc(req.params.id, doc)
    res.json(updatedBot)
  } catch (err) {
    console.error('Upload error:', err)
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/bots/:id/documents/:index — supprimer un document
router.delete('/:id/documents/:index', async (req, res) => {
  try {
    const bot = await botStore.removeDoc(req.params.id, parseInt(req.params.index))
    if (!bot) return res.status(404).json({ error: 'Bot introuvable' })
    res.json(bot)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
