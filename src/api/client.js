const BASE = '/api'

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {},
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Erreur API')
  }
  return res.json()
}

// ── Bots ──────────────────────────────────────────────
export const api = {
  bots: {
    list: () => req('GET', '/bots'),
    get: (id) => req('GET', `/bots/${id}`),
    create: (data) => req('POST', '/bots', data),
    update: (id, data) => req('PUT', `/bots/${id}`, data),
    delete: (id) => req('DELETE', `/bots/${id}`),

    uploadDoc: (botId, file) => {
      const fd = new FormData()
      fd.append('file', file)
      return req('POST', `/bots/${botId}/documents`, fd)
    },

    deleteDoc: (botId, index) => req('DELETE', `/bots/${botId}/documents/${index}`),
  },

  // ── Chat ──────────────────────────────────────────────
  chat: {
    send: (botId, { message, sessionId, history }) =>
      req('POST', `/chat/${botId}`, { message, sessionId, history }),

    conversations: (botId) => req('GET', `/chat/${botId}/conversations`),
    session: (botId, sessionId) => req('GET', `/chat/${botId}/conversations/${sessionId}`),
  },
}
