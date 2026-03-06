import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { buildContextBlock } from './documentParser.js'

// Mapping des noms de modèles frontend → IDs API
const MODEL_MAP = {
  // Claude (Anthropic)
  'claude-sonnet': 'claude-sonnet-4-5',
  'claude-sonnet-4-5': 'claude-sonnet-4-5',
  'claude-haiku': 'claude-haiku-4-5',
  'claude-haiku-4-5': 'claude-haiku-4-5',
  'claude-opus': 'claude-opus-4-5',
  // OpenAI
  'gpt-4o': 'gpt-4o',
  'gpt-4o-mini': 'gpt-4o-mini',
}

const OPENAI_MODELS = new Set(['gpt-4o', 'gpt-4o-mini'])

/**
 * Chat via OpenAI GPT
 */
async function chatOpenAI({ bot, history = [], userMessage }) {
  const apiKey = bot.apiKey?.trim() || process.env.OPENAI_API_KEY
  if (!apiKey) throw new Error('Aucune clé API OpenAI configurée (ni pour ce bot, ni en variable d\'environnement)')

  const client = new OpenAI({ apiKey })
  const modelId = MODEL_MAP[bot.model] || 'gpt-4o'

  const contextBlock = buildContextBlock(bot.docs)
  const systemContent = [
    bot.prompt || 'Tu es un assistant utile et professionnel.',
    contextBlock,
  ].filter(Boolean).join('\n\n')

  const messages = [
    { role: 'system', content: systemContent },
    ...history.map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ]

  const response = await client.chat.completions.create({
    model: modelId,
    max_tokens: 1024,
    messages,
  })

  const text = response.choices[0]?.message?.content || ''

  return {
    text,
    cacheStats: {
      inputTokens: response.usage?.prompt_tokens || 0,
      outputTokens: response.usage?.completion_tokens || 0,
      cacheCreationTokens: 0,
      cacheReadTokens: 0,
    },
  }
}

/**
 * CAG — Cache-Augmented Generation (Claude)
 *
 * Stratégie :
 * 1. On construit un system prompt qui inclut TOUS les documents du bot
 * 2. On active le prompt caching Anthropic sur ce bloc de contexte
 *    → Les tokens du contexte sont mis en cache côté Anthropic
 *    → Les appels suivants ne re-facturent pas ces tokens (~90% d'économie)
 * 3. On envoie l'historique de la conversation + le nouveau message
 */
async function chatClaude({ bot, history = [], userMessage }) {
  const apiKey = bot.apiKey?.trim() || process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('Aucune clé API Anthropic configurée (ni pour ce bot, ni en variable d\'environnement)')

  const client = new Anthropic({ apiKey })
  const modelId = MODEL_MAP[bot.model] || 'claude-sonnet-4-5'

  const contextBlock = buildContextBlock(bot.docs)
  const systemPrompt = bot.prompt || 'Tu es un assistant utile et professionnel.'

  const systemContent = contextBlock
    ? [
        { type: 'text', text: systemPrompt },
        { type: 'text', text: contextBlock, cache_control: { type: 'ephemeral' } },
      ]
    : systemPrompt

  const messages = [
    ...history.map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ]

  const response = await client.messages.create({
    model: modelId,
    max_tokens: 1024,
    system: systemContent,
    messages,
  })

  const assistantText = response.content[0]?.text || ''

  return {
    text: assistantText,
    cacheStats: {
      inputTokens: response.usage?.input_tokens || 0,
      outputTokens: response.usage?.output_tokens || 0,
      cacheCreationTokens: response.usage?.cache_creation_input_tokens || 0,
      cacheReadTokens: response.usage?.cache_read_input_tokens || 0,
    },
  }
}

/**
 * Point d'entrée unifié — route automatiquement vers Claude ou OpenAI
 */
export async function chat({ bot, history = [], userMessage }) {
  const modelKey = bot.model || 'claude-sonnet'
  if (OPENAI_MODELS.has(modelKey)) {
    return chatOpenAI({ bot, history, userMessage })
  }
  return chatClaude({ bot, history, userMessage })
}
