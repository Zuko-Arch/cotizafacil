import React, { useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Cloud,
  Download,
  Edit3,
  Eye,
  FilePlus,
  FileSpreadsheet,
  FileText,
  History,
  Loader2,
  MessageCircle,
  Printer,
  Save,
  User,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import AdSlot from '../components/AdSlot'
import AuthModal from '../components/AuthModal'
import BzartBrandMark from '../components/BzartBrandMark'
import DownloadSuccessModal from '../components/DownloadSuccessModal'
import EditorialSection from '../components/EditorialSection'
import EditorPanel from '../components/EditorPanel'
import Footer from '../components/Footer'
import HistoryModal from '../components/HistoryModal'
import QuoteDocument from '../templates/QuoteDocument'
import { buildWhatsAppSummary, calculateQuoteTotals, formatMoney } from '../utils/calculations'
import {
  DOCUMENT_TYPES,
  PAPER_SIZES,
  createBlankQuote,
  createSampleQuote,
} from '../utils/constants'
import { SITE_CONFIG } from '../utils/siteConfig'
import {
  deleteQuoteFromCloud,
  pullUserCloudData,
  pushAllLocalDataToCloud,
  pushQuoteToCloud,
} from '../utils/cloudSync'
import { isSupabaseConfigured, supabase } from '../utils/supabaseClient'
import {
  bumpFolioCounter,
  deleteQuoteFromHistory,
  getAllQuotesFromHistory,
  getNextFolioCounter,
  loadClients,
  loadDraft,
  loadProfile,
  loadServices,
  replaceAllHistory,
  saveClients,
  saveDraft,
  saveProfile,
  saveQuoteToHistory,
  saveServices,
} from '../utils/storage'

const QUICK_TEMPLATE_PILLS = [
  { id: 'classic', short: 'Clásica' },
  { id: 'modern', short: 'Moderna' },
  { id: 'minimal', short: 'Minimal' },
  { id: 'technical', short: 'Técnica' },
]

export default function HomePage() {
  const [profile, setProfile] = useState(() => loadProfile())
  const [quote, setQuote] = useState(() => {
    const draft = loadDraft()
    if (draft && Array.isArray(draft.items)) return draft
    return createSampleQuote(loadProfile(), getNextFolioCounter())
  })
  const [services, setServices] = useState(() => loadServices())
  const [clients, setClients] = useState(() => loadClients())
  const [history, setHistory] = useState([])

  // UI state
  const [mobileTab, setMobileTab] = useState('edit') // 'edit' | 'preview'
  const [zoomMode, setZoomMode] = useState('fit') // 'fit' | number
  const [autoScale, setAutoScale] = useState(0.76)
  const [exporting, setExporting] = useState('') // '' | 'pdf' | 'docx' | 'xlsx'
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [syncing, setSyncing] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState('')
  const [downloadModal, setDownloadModal] = useState({ open: false, info: null })
  const [toast, setToast] = useState('')

  const previewRef = useRef(null)
  const previewContainerRef = useRef(null)
  const splitDropdownRef = useRef(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  // Cargar historial desde IndexedDB al iniciar
  useEffect(() => {
    getAllQuotesFromHistory().then(setHistory).catch(() => {})
  }, [])

  // Sincronización con Supabase Auth (si está configurado)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return
    let active = true

    const syncAfterLogin = async (signedInUser) => {
      if (!signedInUser) return
      setSyncing(true)
      try {
        const cloud = await pullUserCloudData(signedInUser.id)
        const hasCloudData =
          Boolean(cloud?.profile) ||
          (cloud?.history?.length || 0) > 0 ||
          (cloud?.clients?.length || 0) > 0

        if (hasCloudData && active) {
          if (cloud.profile) {
            setProfile(cloud.profile)
            saveProfile(cloud.profile)
          }
          if (Array.isArray(cloud.services) && cloud.services.length > 0) {
            setServices(cloud.services)
            saveServices(cloud.services)
          }
          if (Array.isArray(cloud.clients) && cloud.clients.length > 0) {
            setClients(cloud.clients)
            saveClients(cloud.clients)
          }
          if (Array.isArray(cloud.history) && cloud.history.length > 0) {
            await replaceAllHistory(cloud.history)
            setHistory(cloud.history)
          }
        } else if (active) {
          const localHistory = await getAllQuotesFromHistory()
          await pushAllLocalDataToCloud(signedInUser.id, {
            profile: loadProfile(),
            folioCounter: getNextFolioCounter(),
            history: localHistory,
            services: loadServices(),
            clients: loadClients(),
          })
        }
        if (active) {
          setLastSyncedAt(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }))
        }
      } catch {
        // Silencioso si no hay conexión momentánea
      } finally {
        if (active) setSyncing(false)
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      const currentUser = data?.session?.user || null
      if (active) setUser(currentUser)
      if (currentUser) syncAfterLogin(currentUser)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user || null
      if (active) setUser(nextUser)
      if (event === 'SIGNED_IN' && nextUser) {
        syncAfterLogin(nextUser)
      }
    })

    return () => {
      active = false
      authListener?.subscription?.unsubscribe()
    }
  }, [])

  // Auto-guardar perfil y borrador en localStorage
  useEffect(() => {
    saveProfile(profile)
  }, [profile])

  useEffect(() => {
    saveDraft(quote)
  }, [quote])

  useEffect(() => {
    saveServices(services)
  }, [services])

  useEffect(() => {
    saveClients(clients)
  }, [clients])

  // Cerrar dropdown del Split-Button al hacer clic fuera
  useEffect(() => {
    if (!exportMenuOpen) return
    const handleOutside = (e) => {
      if (splitDropdownRef.current && !splitDropdownRef.current.contains(e.target)) {
        setExportMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [exportMenuOpen])

  // Ajuste automático de escala de la hoja en el panel derecho
  useEffect(() => {
    const updateScale = () => {
      const container = previewContainerRef.current
      if (!container) return
      const currentPaper = PAPER_SIZES[profile.design.paperSize === 'a4' ? 'a4' : 'letter']
      const availableW = container.clientWidth - 40
      if (availableW > 120) {
        const computed = Math.min(0.95, Math.max(0.36, availableW / currentPaper.widthPx))
        setAutoScale(Number(computed.toFixed(3)))
      }
    }
    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [profile.design.paperSize, mobileTab])

  const effectiveScale = zoomMode === 'fit' ? autoScale : zoomMode
  const paper = PAPER_SIZES[profile.design.paperSize === 'a4' ? 'a4' : 'letter']
  const totals = calculateQuoteTotals(quote)
  const currency = profile?.design?.currency || 'USD'
  const showDecimals = profile?.design?.showDecimals !== false
  const fmt = (val) => formatMoney(val, currency, showDecimals)

  // Actualizadores
  const handleUpdateQuote = (patch) => {
    setQuote((prev) => ({
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    }))
  }

  const handleUpdateBusiness = (patch) => {
    setProfile((prev) => ({
      ...prev,
      business: { ...prev.business, ...patch },
    }))
  }

  const handleUpdateDesign = (patch) => {
    setProfile((prev) => ({
      ...prev,
      design: { ...prev.design, ...patch },
    }))
  }

  // Cambio rápido de tipo de documento en 1 clic
  const handleChangeDocType = (newTypeId) => {
    const docMeta = DOCUMENT_TYPES.find((d) => d.id === newTypeId)
    if (!docMeta) return
    setQuote((prev) => {
      const numberMatch = (prev.folio || '').match(/(\d+)$/)
      const numPart = numberMatch ? numberMatch[1] : String(getNextFolioCounter()).padStart(3, '0')
      return {
        ...prev,
        documentType: docMeta.id,
        folio: `${docMeta.prefix}-${numPart}`,
        updatedAt: new Date().toISOString(),
      }
    })
  }

  const handleBumpFolio = () => {
    const next = bumpFolioCounter()
    const docMeta = DOCUMENT_TYPES.find((d) => d.id === quote.documentType) || DOCUMENT_TYPES[0]
    handleUpdateQuote({ folio: `${docMeta.prefix}-${String(next).padStart(3, '0')}` })
    showToast(`Folio actualizado a ${docMeta.prefix}-${String(next).padStart(3, '0')}`)
  }

  const persistCurrentToHistory = async (silent = false) => {
    const saved = await saveQuoteToHistory(quote)
    const updated = await getAllQuotesFromHistory()
    setHistory(updated)
    if (user?.id) {
      pushQuoteToCloud(user.id, saved)
        .then(() =>
          setLastSyncedAt(
            new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
          )
        )
        .catch(() => {})
    }
    if (!silent) {
      showToast(
        user?.id
          ? `Guardado en historial y nube (${quote.folio})`
          : `Guardado en historial (${quote.folio})`
      )
    }
  }

  const handleManualCloudSync = async () => {
    if (!user?.id) return
    setSyncing(true)
    try {
      const localHistory = await getAllQuotesFromHistory()
      await pushAllLocalDataToCloud(user.id, {
        profile,
        folioCounter: getNextFolioCounter(),
        history: localHistory,
        services,
        clients,
      })
      setLastSyncedAt(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }))
      showToast('Datos sincronizados correctamente en la nube.')
    } catch {
      showToast('No se pudo sincronizar con la nube. Revisa tu conexión.')
    } finally {
      setSyncing(false)
    }
  }

  const handleSignOut = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setUser(null)
    setLastSyncedAt('')
    setAuthOpen(false)
    showToast('Sesión cerrada. Tus datos locales siguen seguros.')
  }

  const handleNewBlankQuote = async () => {
    await persistCurrentToHistory(true)
    const next = bumpFolioCounter()
    setQuote(createBlankQuote(profile, next, quote.documentType))
    showToast('Nuevo documento listo con folio correlativo.')
  }

  // Exportaciones reales (carga diferida para máximo rendimiento inicial)
  const handleExportPdf = async () => {
    if (exporting) return
    setExportMenuOpen(false)
    setExporting('pdf')
    try {
      await persistCurrentToHistory(true)
      const { exportQuoteToPdf } = await import('../utils/exportPdf')
      const filename = await exportQuoteToPdf(previewRef.current, quote, profile)
      setDownloadModal({ open: true, info: { format: 'PDF', filename } })
    } catch (err) {
      showToast(err?.message || 'Error al generar el PDF. Intenta también con Imprimir.')
    } finally {
      setExporting('')
    }
  }

  const handleExportDocx = async () => {
    if (exporting) return
    setExportMenuOpen(false)
    setExporting('docx')
    try {
      await persistCurrentToHistory(true)
      const { exportQuoteToDocx } = await import('../utils/exportDocx')
      const filename = await exportQuoteToDocx(quote, profile)
      setDownloadModal({ open: true, info: { format: 'Word (.docx)', filename } })
    } catch {
      showToast('No se pudo generar el archivo Word (.docx).')
    } finally {
      setExporting('')
    }
  }

  const handleExportExcel = async () => {
    if (exporting) return
    setExportMenuOpen(false)
    setExporting('xlsx')
    try {
      await persistCurrentToHistory(true)
      const { exportQuoteToExcel } = await import('../utils/exportExcel')
      const filename = await exportQuoteToExcel(quote, profile)
      setDownloadModal({ open: true, info: { format: 'Excel (.xlsx)', filename } })
    } catch {
      showToast('No se pudo generar el archivo Excel (.xlsx).')
    } finally {
      setExporting('')
    }
  }

  const handlePrint = async () => {
    setExportMenuOpen(false)
    await persistCurrentToHistory(true)
    window.print()
  }

  const handleCopyWhatsApp = async () => {
    const summary = buildWhatsAppSummary(quote, profile)
    try {
      await navigator.clipboard.writeText(summary)
      showToast('¡Resumen copiado! Pégalo directamente en WhatsApp.')
    } catch {
      const ta = document.createElement('textarea')
      ta.value = summary
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      showToast('¡Resumen copiado para WhatsApp!')
    }
  }

  const handleOpenWhatsApp = () => {
    const summary = buildWhatsAppSummary(quote, profile)
    const digits = (quote.client?.phone || '').replace(/[^\d]/g, '')
    const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/'
    window.open(`${base}?text=${encodeURIComponent(summary)}`, '_blank', 'noopener,noreferrer')
  }

  // Catálogo y clientes
  const handleSaveServiceToCatalog = (item) => {
    const newSrv = {
      id: `srv_${Date.now()}`,
      description: item.description,
      details: item.details || '',
      unit: item.unit || 'Unidad',
      unitPrice: Number(item.unitPrice) || 0,
      taxRate: Number(item.taxRate) || 0,
    }
    setServices((prev) => [newSrv, ...prev])
  }

  const handleSaveClientToDirectory = (clientObj) => {
    setClients((prev) => {
      const existsIdx = prev.findIndex(
        (c) => c.name?.toLowerCase() === clientObj.name?.toLowerCase()
      )
      const record = { ...clientObj, id: existsIdx >= 0 ? prev[existsIdx].id : `cli_${Date.now()}` }
      if (existsIdx >= 0) {
        const copy = [...prev]
        copy[existsIdx] = record
        return copy
      }
      return [record, ...prev]
    })
  }

  // Acciones desde el historial
  const handleConvertQuote = (sourceQuote, targetDocType) => {
    const docMeta = DOCUMENT_TYPES.find((d) => d.id === targetDocType) || DOCUMENT_TYPES[0]
    const next = bumpFolioCounter()
    setQuote({
      ...sourceQuote,
      id: `quote_${Date.now()}`,
      documentType: docMeta.id,
      status: 'borrador',
      folio: `${docMeta.prefix}-${String(next).padStart(3, '0')}`,
      updatedAt: new Date().toISOString(),
    })
    showToast(`Documento duplicado como ${docMeta.label}.`)
  }

  const handleUpdateHistoryStatus = async (quoteId, newStatus) => {
    const target = history.find((h) => h.id === quoteId)
    if (!target) return
    await saveQuoteToHistory({ ...target, status: newStatus })
    const updated = await getAllQuotesFromHistory()
    setHistory(updated)
    if (quote.id === quoteId) {
      setQuote((prev) => ({ ...prev, status: newStatus }))
    }
  }

  const handleDeleteHistoryQuote = async (quoteId) => {
    await deleteQuoteFromHistory(quoteId)
    setHistory((prev) => prev.filter((q) => q.id !== quoteId))
    if (user?.id) {
      deleteQuoteFromCloud(user.id, quoteId).catch(() => {})
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      {/* Toast flotante estilo Figma */}
      {toast && (
        <div className="fixed top-16 right-4 z-50 rounded-full bg-black text-white px-4 py-2 text-xs font-medium shadow-[0_12px_32px_rgba(0,0,0,0.22)] border border-white/10 flex items-center gap-2 print:hidden no-print">
          <Check className="w-3.5 h-3.5 text-[#DCEEB1] shrink-0" />
          {toast}
        </div>
      )}

      {/* BARRA SUPERIOR EDITORIAL (Sistema Figma: blanco puro, hairline #E6E6E6, botones píldora) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E6E6E6] print:hidden no-print">
        <div className="max-w-[1680px] mx-auto px-2 sm:px-6 py-2.5 flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Izquierda: Imagotipo oficial BZart Web - Cotiza + Estado */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <BzartBrandMark variant="light" showToolBadge={true} size="sm" />

            <div
              title={
                user
                  ? `Sesión activa (${user.email})`
                  : 'Tus avances se guardan automáticamente mientras editas'
              }
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7F7F5] text-black text-[11px] font-medium border border-[#E6E6E6]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#1EA64A]" />
              <span>{user ? 'Sincronizado' : 'Guardado automático'}</span>
            </div>
          </div>

          {/* Centro: Selector segmentado tipo píldora (Escritorio) */}
          <nav
            aria-label="Tipo de documento"
            className="hidden xl:flex items-center bg-[#F7F7F5] p-1 rounded-full border border-[#E6E6E6]"
          >
            {DOCUMENT_TYPES.map((dt) => {
              const active = quote.documentType === dt.id
              return (
                <button
                  key={dt.id}
                  type="button"
                  onClick={() => handleChangeDocType(dt.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs transition-all duration-150 ${
                    active
                      ? 'bg-black text-white font-semibold'
                      : 'text-[#555555] font-medium hover:text-black'
                  }`}
                >
                  {dt.label}
                </button>
              )
            })}
          </nav>

          {/* Derecha: Acciones en píldoras + Iniciar sesión destacado en esquina superior derecha */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              aria-label="Historial"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-full text-xs font-medium text-[#555555] hover:text-black hover:bg-[#F7F7F5] transition-colors"
            >
              <History className="w-4 h-4" />
              <span className="hidden md:inline">Historial</span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-full bg-[#F7F7F5] border border-[#E6E6E6] text-black text-[10px] font-mono-num font-semibold">
                {history.length}
              </span>
            </button>

            <button
              type="button"
              onClick={handleNewBlankQuote}
              title="Crear nueva cotización en blanco"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-black bg-white border border-[#E6E6E6] hover:border-black hover:bg-[#F7F7F5] transition-colors"
            >
              <FilePlus className="w-3.5 h-3.5 text-[#555555]" />
              <span>Nueva</span>
            </button>

            <button
              type="button"
              onClick={handleCopyWhatsApp}
              title="Copiar resumen comercial para WhatsApp"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#C8E6CD]/65 text-black hover:bg-[#C8E6CD] border border-[#1EA64A]/20 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#1EA64A]" />
              <span className="hidden md:inline">WhatsApp</span>
            </button>

            {/* Primary Split-Button Píldora Negra Figma: Descargar PDF */}
            <div ref={splitDropdownRef} className="relative inline-flex rounded-full">
              <button
                type="button"
                onClick={handleExportPdf}
                disabled={Boolean(exporting)}
                className="inline-flex items-center gap-1 sm:gap-1.5 pl-2.5 pr-2 sm:pl-4 sm:pr-3 py-1.5 rounded-l-full bg-black hover:bg-neutral-800 disabled:opacity-60 text-white text-xs font-semibold transition-colors"
              >
                {exporting === 'pdf' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span className="sm:hidden">PDF</span>
                <span className="hidden sm:inline">Descargar PDF</span>
              </button>
              <button
                type="button"
                aria-label="Más opciones de exportación"
                aria-expanded={exportMenuOpen}
                onClick={() => setExportMenuOpen((prev) => !prev)}
                className="inline-flex items-center pl-1 pr-2 sm:px-2.5 py-1.5 rounded-r-full bg-black hover:bg-neutral-800 text-white border-l border-white/20 transition-colors"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {exportMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl bg-white shadow-[0_16px_44px_rgba(0,0,0,0.14)] border border-[#E6E6E6] p-1.5 z-50">
                  <button
                    type="button"
                    onClick={handleExportDocx}
                    disabled={Boolean(exporting)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-black hover:bg-[#F7F7F5] transition-colors text-left"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#C5B0F4]/45 text-black flex items-center justify-center shrink-0">
                      {exporting === 'docx' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileText className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <div>
                      <span className="block">Exportar Word (.docx)</span>
                      <span className="block text-[10px] font-normal text-[#555555]">
                        Tablas editables y colores de marca
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportExcel}
                    disabled={Boolean(exporting)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-black hover:bg-[#F7F7F5] transition-colors text-left"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#C8E6CD]/70 text-black flex items-center justify-center shrink-0">
                      {exporting === 'xlsx' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <div>
                      <span className="block">Exportar Excel (.xlsx)</span>
                      <span className="block text-[10px] font-normal text-[#555555]">
                        Con fórmulas automáticas
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false)
                      handleCopyWhatsApp()
                    }}
                    className="sm:hidden w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-black hover:bg-[#F7F7F5] transition-colors text-left"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#DCEEB1] text-black flex items-center justify-center shrink-0">
                      <MessageCircle className="w-3.5 h-3.5" />
                    </span>
                    <span>Copiar resumen WhatsApp</span>
                  </button>

                  <div className="my-1 border-t border-[#F1F1F1]" />

                  <button
                    type="button"
                    onClick={handlePrint}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-black hover:bg-[#F7F7F5] transition-colors text-left"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#F7F7F5] border border-[#E6E6E6] text-[#555555] flex items-center justify-center shrink-0">
                      <Printer className="w-3.5 h-3.5" />
                    </span>
                    <span>Imprimir / Guardar PDF</span>
                  </button>
                </div>
              )}
            </div>

            {/* ESQUINA SUPERIOR DERECHA: Botón Iniciar sesión destacado estilo Figma Lila (#C5B0F4) */}
            <button
              type="button"
              data-testid="top-right-login-btn"
              onClick={() => setAuthOpen(true)}
              title={user ? `Conectado como ${user.email}` : 'Iniciar sesión o crear cuenta gratis'}
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                user
                  ? 'bg-[#C8E6CD] hover:bg-[#B4DDBB] text-black border border-[#1EA64A]/35'
                  : 'bg-[#C5B0F4] hover:bg-[#B49AEF] text-black border border-black/15 hover:border-black'
              }`}
            >
              {user ? (
                <Cloud className="w-3.5 h-3.5 text-[#1EA64A] shrink-0" />
              ) : (
                <User className="w-3.5 h-3.5 text-black shrink-0" />
              )}
              <span className="sm:hidden">{user ? 'Cuenta' : 'Entrar'}</span>
              <span className="hidden sm:inline">{user ? 'Mi cuenta' : 'Iniciar sesión'}</span>
            </button>
          </div>
        </div>

        {/* Selector de tipo de documento en pantallas menores a xl */}
        <div className="xl:hidden border-t border-[#F1F1F1] px-3 py-1.5 bg-[#F7F7F5] flex items-center gap-1 overflow-x-auto no-scrollbar">
          {DOCUMENT_TYPES.map((dt) => {
            const active = quote.documentType === dt.id
            return (
              <button
                key={dt.id}
                type="button"
                onClick={() => handleChangeDocType(dt.id)}
                className={`px-3 py-1 rounded-full text-[11px] shrink-0 transition ${
                  active
                    ? 'bg-black text-white font-semibold'
                    : 'text-[#555555] font-medium hover:text-black'
                }`}
              >
                {dt.label}
              </button>
            )
          })}
        </div>

        {/* Pestañas Móvil: Editar / Vista Previa */}
        <div className="lg:hidden border-t border-[#E6E6E6] grid grid-cols-2 bg-white">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition ${
              mobileTab === 'edit'
                ? 'border-black text-black bg-[#F7F7F5]/60'
                : 'border-transparent text-[#555555]'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Editar Datos
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition ${
              mobileTab === 'preview'
                ? 'border-black text-black bg-[#F7F7F5]/60'
                : 'border-transparent text-[#555555]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Vista Previa ({fmt(totals.total)})
          </button>
        </div>
      </header>

      {/* ÁREA PRINCIPAL SPLIT-SCREEN (45% Editor / 55% Lienzo Vivo) */}
      <main className="flex-1 w-full max-w-[1680px] mx-auto">
        <div className="flex flex-col lg:flex-row items-stretch">
          {/* PANEL IZQUIERDO: EDITOR + BARRA RESUMEN FIJA INFERIOR */}
          <section
            className={`w-full lg:w-[45%] flex flex-col border-r border-[#E6E6E6] bg-[#F7F7F5] print:hidden no-print ${
              mobileTab === 'preview' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="flex-1 px-3 sm:px-5 pt-2 pb-6">
              <EditorPanel
                quote={quote}
                profile={profile}
                services={services}
                clients={clients}
                onUpdateQuote={handleUpdateQuote}
                onUpdateBusiness={handleUpdateBusiness}
                onUpdateDesign={handleUpdateDesign}
                onSaveServiceToCatalog={handleSaveServiceToCatalog}
                onSaveClientToDirectory={handleSaveClientToDirectory}
                onBumpFolio={handleBumpFolio}
              />
            </div>

            {/* BARRA RESUMEN FIJA INFERIOR (Monocromo limpio Figma) */}
            <div className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#E6E6E6] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 sm:gap-5">
                <div className="hidden sm:block">
                  <span className="block font-mono-eyebrow text-[9px] text-[#666666]">
                    Subtotal
                  </span>
                  <span className="font-mono-num text-xs font-semibold text-black">
                    {fmt(totals.subtotal)}
                  </span>
                </div>

                {totals.taxAmount > 0 && (
                  <div className="hidden sm:block">
                    <span className="block font-mono-eyebrow text-[9px] text-[#666666]">
                      {quote.taxMode === 'global'
                        ? `${quote.globalTaxName || 'IVA'} (${quote.globalTaxRate}%)`
                        : 'Impuestos'}
                    </span>
                    <span className="font-mono-num text-xs font-semibold text-black">
                      {fmt(totals.taxAmount)}
                    </span>
                  </div>
                )}

                <div className="sm:pl-4 sm:border-l sm:border-[#E6E6E6]">
                  <span className="block font-mono-eyebrow text-[9px] text-[#555555]">
                    Total ({currency})
                  </span>
                  <span className="font-mono-num text-base font-bold text-black">
                    {fmt(totals.total)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => persistCurrentToHistory(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E6E6E6] bg-white hover:border-black hover:bg-[#F7F7F5] text-xs font-medium text-black transition-colors"
                >
                  <Save className="w-3.5 h-3.5 text-[#555555]" />
                  <span>Guardar</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  disabled={Boolean(exporting)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black hover:bg-neutral-800 disabled:opacity-60 text-white text-xs font-semibold transition-colors"
                >
                  {exporting === 'pdf' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>Exportar PDF</span>
                </button>
              </div>
            </div>
          </section>

          {/* PANEL DERECHO: LIENZO FIGMA CON BARRA FLOTANTE PÍLDORA */}
          <section
            className={`w-full lg:w-[55%] dot-grid-canvas lg:sticky lg:top-[57px] lg:h-[calc(100vh-57px)] flex flex-col items-center p-4 sm:p-5 overflow-hidden print-only-container ${
              mobileTab === 'edit' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* BARRA FLOTANTE PÍLDORA (Plantillas 1-clic + Carta/A4 + Zoom + Word/Excel/Print) */}
            <div className="z-20 mb-4 bg-white/95 backdrop-blur-md border border-[#E6E6E6] shadow-[0_8px_28px_rgba(0,0,0,0.06)] rounded-full px-2.5 py-1.5 flex flex-wrap items-center justify-center gap-2 print:hidden no-print">
              {/* 4 Plantillas en 1 clic */}
              <div className="flex items-center bg-[#F7F7F5] p-0.5 rounded-full border border-[#E6E6E6]">
                {QUICK_TEMPLATE_PILLS.map((tpl) => {
                  const active = profile.design.template === tpl.id
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleUpdateDesign({ template: tpl.id })}
                      className={`px-3 py-1 rounded-full text-xs transition-all ${
                        active
                          ? 'bg-black text-white font-semibold'
                          : 'text-[#555555] font-medium hover:text-black'
                      }`}
                    >
                      {tpl.short}
                    </button>
                  )
                })}
              </div>

              <div className="h-4 w-px bg-[#E6E6E6] hidden sm:block" />

              {/* Toggle Carta / A4 */}
              <div className="flex items-center bg-[#F7F7F5] p-0.5 rounded-full border border-[#E6E6E6] text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => handleUpdateDesign({ paperSize: 'letter' })}
                  className={`px-2.5 py-1 rounded-full transition ${
                    profile.design.paperSize !== 'a4'
                      ? 'bg-white text-black font-semibold shadow-2xs'
                      : 'text-[#555555] hover:text-black'
                  }`}
                >
                  Carta
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateDesign({ paperSize: 'a4' })}
                  className={`px-2.5 py-1 rounded-full transition ${
                    profile.design.paperSize === 'a4'
                      ? 'bg-white text-black font-semibold shadow-2xs'
                      : 'text-[#555555] hover:text-black'
                  }`}
                >
                  A4
                </button>
              </div>

              {/* Controles de Zoom */}
              <div className="flex items-center gap-0.5 bg-[#F7F7F5] border border-[#E6E6E6] px-1.5 py-0.5 rounded-full text-[11px] font-mono-num font-semibold text-black">
                <button
                  type="button"
                  onClick={() =>
                    setZoomMode((z) => {
                      const curr = z === 'fit' ? autoScale : z
                      return Math.max(0.45, Number((curr - 0.1).toFixed(2)))
                    })
                  }
                  className="p-1 text-[#555555] hover:text-black"
                  title="Alejar"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomMode('fit')}
                  title="Ajustar al ancho"
                  className={`px-2 py-0.5 rounded-full transition ${
                    zoomMode === 'fit' ? 'bg-white text-black shadow-2xs' : 'hover:text-black'
                  }`}
                >
                  {Math.round(effectiveScale * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setZoomMode((z) => {
                      const curr = z === 'fit' ? autoScale : z
                      return Math.min(1.15, Number((curr + 0.1).toFixed(2)))
                    })
                  }
                  className="p-1 text-[#555555] hover:text-black"
                  title="Acercar"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="h-4 w-px bg-[#E6E6E6] hidden sm:block" />

              {/* Accesos rápidos de 1 clic: Word, Excel e Imprimir */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleExportDocx}
                  disabled={Boolean(exporting)}
                  title="Exportar Word (.docx)"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium text-black hover:bg-[#C5B0F4]/40 transition-colors"
                >
                  {exporting === 'docx' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden xl:inline">Word</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportExcel}
                  disabled={Boolean(exporting)}
                  title="Exportar Excel (.xlsx) con fórmulas"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium text-black hover:bg-[#C8E6CD]/70 transition-colors"
                >
                  {exporting === 'xlsx' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden xl:inline">Excel</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  title="Imprimir o Guardar PDF nativo"
                  className="p-1.5 rounded-full text-[#555555] hover:text-black hover:bg-[#F7F7F5] transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Hoja escalada centrada con scroll independiente */}
            <div
              ref={previewContainerRef}
              className="w-full flex-1 overflow-auto custom-scrollbar flex justify-center pb-8 print-only-container"
            >
              <div
                className="origin-top transition-transform duration-150 print-only-container"
                style={{
                  transform: `scale(${effectiveScale})`,
                  width: `${paper.widthPx}px`,
                  marginBottom: `${Math.round((effectiveScale - 1) * paper.minHeightPx)}px`,
                }}
              >
                <QuoteDocument ref={previewRef} quote={quote} profile={profile} />
              </div>
            </div>
          </section>
        </div>

        {/* BANNER PUBLICITARIO HORIZONTAL DISCRETO DEBAJO DE LA HERRAMIENTA (solo activo con AdSense real) */}
        {SITE_CONFIG.adsense.enabled &&
          SITE_CONFIG.adsense.clientId &&
          !SITE_CONFIG.adsense.clientId.includes('XXXX') && (
            <div className="px-4 sm:px-6 py-8 bg-[#f6f6f8] border-t border-slate-200/70">
              <AdSlot slotId={SITE_CONFIG.adsense.slots.belowTool} format="horizontal" />
            </div>
          )}
      </main>

      {/* CONTENIDO EDITORIAL SEO PARA ADSENSE Y GOOGLE */}
      <EditorialSection />

      {/* PIE DE PÁGINA CON ENLACES LEGALES */}
      <Footer showAd={true} />

      {/* MODALES */}
      <HistoryModal
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        history={history}
        services={services}
        profile={profile}
        onLoadQuote={(q) => {
          setQuote(q)
          showToast(`Documento ${q.folio} cargado en el editor.`)
        }}
        onConvertQuote={handleConvertQuote}
        onUpdateStatus={handleUpdateHistoryStatus}
        onDeleteQuote={handleDeleteHistoryQuote}
        onSaveServices={setServices}
        onBackupRestored={(restored) => {
          setProfile(restored.profile)
          setServices(restored.services)
          setClients(restored.clients)
          setHistory(restored.history)
          showToast('Copia de seguridad restaurada correctamente.')
        }}
      />

      <DownloadSuccessModal
        isOpen={downloadModal.open}
        onClose={() => setDownloadModal({ open: false, info: null })}
        exportInfo={downloadModal.info}
        onCopyWhatsApp={handleCopyWhatsApp}
        onOpenWhatsApp={handleOpenWhatsApp}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        user={user}
        syncing={syncing}
        lastSyncedAt={lastSyncedAt}
        onManualSync={handleManualCloudSync}
        onSignOut={handleSignOut}
      />
    </div>
  )
}
