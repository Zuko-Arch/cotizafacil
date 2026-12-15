import { DEFAULT_BRAND_PROFILE, DEFAULT_SERVICES_CATALOG } from './constants'

const KEYS = {
  PROFILE: 'cotizafacil_profile_v2',
  DRAFT: 'cotizafacil_draft_v2',
  SERVICES: 'cotizafacil_services_v2',
  CLIENTS: 'cotizafacil_clients_v2',
  FOLIO_COUNTER: 'cotizafacil_folio_counter_v2',
  HISTORY_FALLBACK: 'cotizafacil_history_fallback_v2',
  COOKIE_CONSENT: 'cotizafacil_cookie_consent_v1',
}

const DB_NAME = 'cotizafacil_db'
const DB_VERSION = 1
const QUOTES_STORE = 'quotes'

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function loadProfile() {
  const saved = safeJsonParse(localStorage.getItem(KEYS.PROFILE), null)
  if (!saved) return DEFAULT_BRAND_PROFILE
  return {
    ...DEFAULT_BRAND_PROFILE,
    ...saved,
    business: { ...DEFAULT_BRAND_PROFILE.business, ...(saved.business || {}) },
    design: { ...DEFAULT_BRAND_PROFILE.design, ...(saved.design || {}) },
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile))
  } catch {
    // QuotaExceededError silencioso si el navegador está en modo restringido
  }
}

export function loadDraft() {
  return safeJsonParse(localStorage.getItem(KEYS.DRAFT), null)
}

export function saveDraft(quote) {
  try {
    localStorage.setItem(KEYS.DRAFT, JSON.stringify(quote))
  } catch {
    // Ignorar error de cuota
  }
}

export function loadServices() {
  const saved = safeJsonParse(localStorage.getItem(KEYS.SERVICES), null)
  return Array.isArray(saved) ? saved : DEFAULT_SERVICES_CATALOG
}

export function saveServices(services) {
  try {
    localStorage.setItem(KEYS.SERVICES, JSON.stringify(services))
  } catch {
    // Ignorar
  }
}

export function loadClients() {
  const saved = safeJsonParse(localStorage.getItem(KEYS.CLIENTS), null)
  return Array.isArray(saved) ? saved : []
}

export function saveClients(clients) {
  try {
    localStorage.setItem(KEYS.CLIENTS, JSON.stringify(clients))
  } catch {
    // Ignorar
  }
}

export function getNextFolioCounter() {
  const current = parseInt(localStorage.getItem(KEYS.FOLIO_COUNTER) || '1', 10)
  return Number.isNaN(current) || current < 1 ? 1 : current
}

export function bumpFolioCounter(minNext) {
  const current = getNextFolioCounter()
  const next = Math.max(current + 1, minNext || current + 1)
  try {
    localStorage.setItem(KEYS.FOLIO_COUNTER, String(next))
  } catch {
    // Ignorar
  }
  return next
}

export function getCookieConsent() {
  return localStorage.getItem(KEYS.COOKIE_CONSENT)
}

export function setCookieConsent(value) {
  try {
    localStorage.setItem(KEYS.COOKIE_CONSENT, value)
  } catch {
    // Ignorar
  }
}

// ============================================================
// IndexedDB para historial ilimitado (con fallback localStorage)
// ============================================================

function openQuotesDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(QUOTES_STORE)) {
        const store = db.createObjectStore(QUOTES_STORE, { keyPath: 'id' })
        store.createIndex('updatedAt', 'updatedAt', { unique: false })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function getAllQuotesFromHistory() {
  try {
    const db = await openQuotesDb()
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(QUOTES_STORE, 'readonly')
      const store = tx.objectStore(QUOTES_STORE)
      const req = store.getAll()
      req.onsuccess = () => {
        const list = (req.result || []).sort(
          (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
        )
        resolve(list)
      }
      req.onerror = () => reject(req.error)
    })
  } catch {
    const fallback = safeJsonParse(localStorage.getItem(KEYS.HISTORY_FALLBACK), [])
    return Array.isArray(fallback)
      ? fallback.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
      : []
  }
}

export async function saveQuoteToHistory(quote) {
  const record = {
    ...quote,
    updatedAt: new Date().toISOString(),
  }
  try {
    const db = await openQuotesDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(QUOTES_STORE, 'readwrite')
      tx.objectStore(QUOTES_STORE).put(record)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch {
    const list = safeJsonParse(localStorage.getItem(KEYS.HISTORY_FALLBACK), [])
    const filtered = Array.isArray(list) ? list.filter((q) => q.id !== record.id) : []
    filtered.unshift(record)
    localStorage.setItem(KEYS.HISTORY_FALLBACK, JSON.stringify(filtered.slice(0, 100)))
  }
  return record
}

export async function deleteQuoteFromHistory(id) {
  try {
    const db = await openQuotesDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(QUOTES_STORE, 'readwrite')
      tx.objectStore(QUOTES_STORE).delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch {
    const list = safeJsonParse(localStorage.getItem(KEYS.HISTORY_FALLBACK), [])
    const filtered = Array.isArray(list) ? list.filter((q) => q.id !== id) : []
    localStorage.setItem(KEYS.HISTORY_FALLBACK, JSON.stringify(filtered))
  }
}

export async function replaceAllHistory(quotes) {
  if (!Array.isArray(quotes)) return
  try {
    const db = await openQuotesDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(QUOTES_STORE, 'readwrite')
      const store = tx.objectStore(QUOTES_STORE)
      store.clear()
      quotes.forEach((q) => {
        if (q && q.id) store.put(q)
      })
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch {
    localStorage.setItem(KEYS.HISTORY_FALLBACK, JSON.stringify(quotes.slice(0, 100)))
  }
}

/**
 * Exporta toda la configuración, catálogo, clientes e historial a un JSON descargable.
 */
export async function buildBackupJson() {
  const history = await getAllQuotesFromHistory()
  return {
    app: 'CotizaFácil',
    version: '2.0',
    exportedAt: new Date().toISOString(),
    profile: loadProfile(),
    services: loadServices(),
    clients: loadClients(),
    folioCounter: getNextFolioCounter(),
    history,
  }
}

/**
 * Restaura un respaldo JSON exportado previamente.
 */
export async function importBackupJson(parsed) {
  if (!parsed || parsed.app !== 'CotizaFácil') {
    throw new Error('El archivo no corresponde a un respaldo válido de CotizaFácil.')
  }
  if (parsed.profile) saveProfile(parsed.profile)
  if (Array.isArray(parsed.services)) saveServices(parsed.services)
  if (Array.isArray(parsed.clients)) saveClients(parsed.clients)
  if (typeof parsed.folioCounter === 'number' && parsed.folioCounter >= 1) {
    localStorage.setItem(KEYS.FOLIO_COUNTER, String(parsed.folioCounter))
  }
  if (Array.isArray(parsed.history)) {
    await replaceAllHistory(parsed.history)
  }
  return {
    profile: loadProfile(),
    services: loadServices(),
    clients: loadClients(),
    history: await getAllQuotesFromHistory(),
  }
}
