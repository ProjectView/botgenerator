import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import mammoth from 'mammoth'
import { parse as csvParse } from 'csv-parse/sync'

// pdf-parse est un module CJS, on l'importe via createRequire
const require = createRequire(import.meta.url)
const pdfParse = require('pdf-parse')

/**
 * Parse un fichier uploadé et retourne son contenu texte brut.
 * Supporte : PDF, TXT, CSV, JSON, DOCX
 */
export async function parseDocument(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase().replace('.', '')
  const buffer = fs.readFileSync(filePath)

  switch (ext) {
    case 'pdf': {
      const data = await pdfParse(buffer)
      return data.text
    }

    case 'txt':
    case 'md': {
      return buffer.toString('utf-8')
    }

    case 'csv': {
      const records = csvParse(buffer, { columns: true, skip_empty_lines: true })
      // Convertit en texte lisible
      if (records.length === 0) return ''
      const headers = Object.keys(records[0]).join(' | ')
      const rows = records.map(r => Object.values(r).join(' | ')).join('\n')
      return `${headers}\n${'-'.repeat(headers.length)}\n${rows}`
    }

    case 'json': {
      const obj = JSON.parse(buffer.toString('utf-8'))
      return JSON.stringify(obj, null, 2)
    }

    case 'docx': {
      const result = await mammoth.extractRawText({ buffer })
      return result.value
    }

    default:
      throw new Error(`Format de fichier non supporté : ${ext}`)
  }
}

/**
 * Formate le contenu de tous les documents d'un bot
 * pour injection dans le prompt système (CAG).
 */
export function buildContextBlock(docs) {
  if (!docs || docs.length === 0) return ''

  const sections = docs.map((doc, i) => {
    return `--- DOCUMENT ${i + 1} : ${doc.name} ---\n${doc.content}\n--- FIN DOCUMENT ${i + 1} ---`
  })

  return `\n\n=== BASE DE CONNAISSANCE ===\nVoici les documents de référence à utiliser pour répondre :\n\n${sections.join('\n\n')}\n=== FIN BASE DE CONNAISSANCE ===`
}
