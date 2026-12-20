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

const LEGACY_DEMO_SERVICE_NAMES = new Set([
  'Consultoría Estratégica Digital',
  'Diseño de Identidad Visual (Logo + Manual)',
  'Soporte Técnico y Mantenimiento Web',
])

const LEGACY_DEMO_STRINGS = new Set([
  'Estudio Creativo Nova',
  '0614-290392-104-8',
  'contacto@estudionova.com',
  '+503 7000-0000',
  'www.estudionova.com',
  'Av. Principal #245, Oficina 4B',
  'Dirección Comercial',
  'Representante Autorizado',
  'Banco Nacional · Cuenta Corriente #0012-3456-7890 · Titular: Estudio Creativo Nova',
  '50% de anticipo al aprobar la cotización y 50% contra entrega final.',
  '10 días hábiles a partir de la recepción del anticipo y materiales.',
  'Precios expresados en la moneda indicada. Cualquier alcance adicional fuera de lo detallado se cotizará por separado.',
])

function cleanLegacyDemoString(val) {
  if (typeof val !== 'string') return ''
  return LEGACY_DEMO_STRINGS.has(val.trim()) ? '' : val
}

export function loadProfile() {
  const saved = safeJsonParse(localStorage.getItem(KEYS.PROFILE), null)
  if (!saved) return DEFAULT_BRAND_PROFILE

  const rawBiz = saved.business || {}
  const rawDesign = saved.design || {}
  const hadLegacyDemo =
    LEGACY_DEMO_STRINGS.has((rawBiz.name || '').trim()) ||
    LEGACY_DEMO_STRINGS.has((rawBiz.email || '').trim()) ||
    LEGACY_DEMO_STRINGS.has((saved.bankInfo || '').trim())

  const merged = {
    ...DEFAULT_BRAND_PROFILE,
    ...saved,
    bankInfo: cleanLegacyDemoString(saved.bankInfo),
    paymentTerms: hadLegacyDemo
      ? cleanLegacyDemoString(saved.paymentTerms)
      : (saved.paymentTerms ?? ''),
    deliveryTime: hadLegacyDemo
      ? cleanLegacyDemoString(saved.deliveryTime)
      : (saved.deliveryTime ?? ''),
    notes: hadLegacyDemo ? cleanLegacyDemoString(saved.notes) : (saved.notes ?? ''),
    business: {
      ...DEFAULT_BRAND_PROFILE.business,
      ...rawBiz,
      taxIdLabel:
        hadLegacyDemo && rawBiz.taxIdLabel === 'NIT / RFC'
          ? 'ID Fiscal'
          : (rawBiz.taxIdLabel || 'ID Fiscal'),
      name: cleanLegacyDemoString(rawBiz.name),
      taxId: cleanLegacyDemoString(rawBiz.taxId),
      email: cleanLegacyDemoString(rawBiz.email),
      phone: cleanLegacyDemoString(rawBiz.phone),
      website: cleanLegacyDemoString(rawBiz.website),
      address: cleanLegacyDemoString(rawBiz.address),
    },
    design: {
      ...DEFAULT_BRAND_PROFILE.design,
      ...rawDesign,
      signatureName: hadLegacyDemo
        ? cleanLegacyDemoString(rawDesign.signatureName)
        : (rawDesign.signatureName ?? ''),
      signatureRole: hadLegacyDemo
        ? cleanLegacyDemoString(rawDesign.signatureRole)
        : (rawDesign.signatureRole ?? ''),
    },
  }

  if (hadLegacyDemo) {
    saveProfile(merged)
  }
  return merged
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile))
  } catch {
    // QuotaExceededError silencioso si el navegador está en modo restringido
  }
}

function isLegacyDemoQuote(q) {
  return (
    q?.client?.name === 'Comercial Horizonte S.A.' &&
    q?.projectTitle === 'Diseño y Desarrollo de Sitio Web Corporativo'
  )
}

export function loadDraft() {
  const draft = safeJsonParse(localStorage.getItem(KEYS.DRAFT), null)
  if (!draft) return null

  const isLegacyDemoDraft =
    isLegacyDemoQuote(draft) ||
    draft.client?.name === 'Comercial Horizonte S.A.' ||
    draft.client?.email === 'lmendez@horizonte.com' ||
    draft.projectTitle === 'Diseño y Desarrollo de Sitio Web Corporativo'

  if (isLegacyDemoDraft) {
    try {
      localStorage.removeItem(KEYS.DRAFT)
    } catch {
      // Ignorar
    }
    return null
  }
  return draft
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
  if (!Array.isArray(saved)) return DEFAULT_SERVICES_CATALOG
  const cleaned = saved.filter(
    (s) =>
      !(
        ['srv_1', 'srv_2', 'srv_3'].includes(s?.id) &&
        LEGACY_DEMO_SERVICE_NAMES.has((s?.description || '').trim())
      )
  )
  if (cleaned.length !== saved.length) {
    saveServices(cleaned)
  }
  return cleaned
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
  if (!Array.isArray(saved)) return []
  const cleaned = saved.filter(
    (c) => c?.name !== 'Comercial Horizonte S.A.' && c?.email !== 'lmendez@horizonte.com'
  )
  if (cleaned.length !== saved.length) {
    saveClients(cleaned)
  }
  return cleaned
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
    const rawList = await new Promise((resolve, reject) => {
      const tx = db.transaction(QUOTES_STORE, 'readonly')
      const store = tx.objectStore(QUOTES_STORE)
      const req = store.getAll()
      req.onsuccess = () => resolve(req.result || [])
      req.onerror = () => reject(req.error)
    })

    const demoEntries = rawList.filter((q) => isLegacyDemoQuote(q))
    if (demoEntries.length > 0) {
      await Promise.all(demoEntries.map((q) => deleteQuoteFromHistory(q.id).catch(() => {})))
    }

    return rawList
      .filter((q) => !isLegacyDemoQuote(q))
      .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
  } catch {
    const fallback = safeJsonParse(localStorage.getItem(KEYS.HISTORY_FALLBACK), [])
    if (!Array.isArray(fallback)) return []
    const cleaned = fallback.filter((q) => !isLegacyDemoQuote(q))
    if (cleaned.length !== fallback.length) {
      try {
        localStorage.setItem(KEYS.HISTORY_FALLBACK, JSON.stringify(cleaned))
      } catch {
        // Ignorar
      }
    }
    return cleaned.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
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
    app: 'BZart Cotiza',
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
  if (!parsed || !['BZart Cotiza', 'CotizaFácil'].includes(parsed.app)) {
    throw new Error('El archivo seleccionado no corresponde a una copia de seguridad válida.')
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
