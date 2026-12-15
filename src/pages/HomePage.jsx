import React, { useEffect, useRef, useState } from 'react'
import {
  Check,
  Download,
  Edit3,
  Eye,
  FileCheck2,
  FilePlus,
  FileSpreadsheet,
  FileText,
  History,
  Loader2,
  MessageCircle,
  Printer,
  Save,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import AdSlot from '../components/AdSlot'
import DownloadSuccessModal from '../components/DownloadSuccessModal'
import EditorialSection from '../components/EditorialSection'
import EditorPanel from '../components/EditorPanel'
import Footer from '../components/Footer'
import HistoryModal from '../components/HistoryModal'
import QuoteDocument from '../templates/QuoteDocument'
import { buildWhatsAppSummary } from '../utils/calculations'
import {
  DOCUMENT_TYPES,
  PAPER_SIZES,
  createBlankQuote,
  createSampleQuote,
} from '../utils/constants'
import { SITE_CONFIG } from '../utils/siteConfig'
import {
  bumpFolioCounter,
  deleteQuoteFromHistory,
  getAllQuotesFromHistory,
  getNextFolioCounter,
  loadClients,
  loadDraft,
  loadProfile,
  loadServices,
  saveClients,
  saveDraft,
  saveProfile,
  saveQuoteToHistory,
  saveServices,
} from '../utils/storage'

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
  const [historyOpen, setHistoryOpen] = useState(false)
  const [downloadModal, setDownloadModal] = useState({ open: false, info: null })
  const [toast, setToast] = useState('')

  const previewRef = useRef(null)
  const previewContainerRef = useRef(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  // Cargar historial desde IndexedDB al iniciar
  useEffect(() => {
    getAllQuotesFromHistory().then(setHistory).catch(() => {})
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

  // Ajuste automático de escala de la hoja en el panel derecho
  useEffect(() => {
    const updateScale = () => {
      const container = previewContainerRef.current
      if (!container) return
      const paper = PAPER_SIZES[profile.design.paperSize === 'a4' ? 'a4' : 'letter']
      const availableW = container.clientWidth - 32
      if (availableW > 120) {
        const computed = Math.min(1, Math.max(0.36, availableW / paper.widthPx))
        setAutoScale(Number(computed.toFixed(3)))
      }
    }
    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [profile.design.paperSize, mobileTab])

  const effectiveScale = zoomMode === 'fit' ? autoScale : zoomMode
  const paper = PAPER_SIZES[profile.design.paperSize === 'a4' ? 'a4' : 'letter']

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

  // Cambio rápido de tipo de documento en 1 clic (ajusta prefijo del folio si aplica)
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
    await saveQuoteToHistory(quote)
    const updated = await getAllQuotesFromHistory()
    setHistory(updated)
    if (!silent) showToast(`Guardado en historial (${quote.folio})`)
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
    await persistCurrentToHistory(true)
    window.print()
  }

  const handleCopyWhatsApp = async () => {
    const summary = buildWhatsAppSummary(quote, profile)
    try {
      await navigator.clipboard.writeText(summary)
      showToast('¡Resumen copiado! Pégalo directamente en WhatsApp.')
    } catch {
      // Fallback para contextos sin clipboard API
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
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/80">
      {/* Toast flotante */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-semibold shadow-2xl flex items-center gap-2 print:hidden no-print">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          {toast}
        </div>
      )}

      {/* BARRA SUPERIOR */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs print:hidden no-print">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Marca + Selector 1-clic de Tipo de Documento */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <span className="block text-sm font-extrabold text-slate-900 tracking-tight">
                  {SITE_CONFIG.appName}
                </span>
                <span className="hidden sm:block text-[10px] font-medium text-emerald-600">
                  100% Gratis · Local-First
                </span>
              </div>
            </div>

            <div className="h-6 w-px bg-slate-200 hidden md:block" />

            {/* Selector 1-clic */}
            <div className="inline-flex flex-wrap items-center rounded-xl bg-slate-100 p-1 gap-0.5">
              {DOCUMENT_TYPES.map((dt) => {
                const active = quote.documentType === dt.id
                return (
                  <button
                    key={dt.id}
                    type="button"
                    onClick={() => handleChangeDocType(dt.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      active
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {dt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Botones de Acción y Exportación */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={Boolean(exporting)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition"
            >
              {exporting === 'pdf' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>PDF</span>
            </button>

            <button
              type="button"
              onClick={handleExportDocx}
              disabled={Boolean(exporting)}
              title="Descargar Word editable (.docx)"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition"
            >
              {exporting === 'docx' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileText className="w-3.5 h-3.5" />
              )}
              <span>Word</span>
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              disabled={Boolean(exporting)}
              title="Descargar Excel (.xlsx) con fórmulas"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition"
            >
              {exporting === 'xlsx' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileSpreadsheet className="w-3.5 h-3.5" />
              )}
              <span>Excel</span>
            </button>

            <button
              type="button"
              onClick={handleCopyWhatsApp}
              title="Copiar resumen formateado para WhatsApp"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              title="Imprimir o Guardar PDF nativo del navegador"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Imprimir</span>
            </button>

            <button
              type="button"
              onClick={() => persistCurrentToHistory(false)}
              title="Guardar en el historial local"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Guardar</span>
            </button>

            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition"
            >
              <History className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden md:inline">Historial / JSON</span>
              {history.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                  {history.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleNewBlankQuote}
              title="Crear nueva cotización en blanco"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition"
            >
              <FilePlus className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Nueva</span>
            </button>
          </div>
        </div>

        {/* Pestañas Móvil: Editar / Vista Previa */}
        <div className="lg:hidden border-t border-slate-200 grid grid-cols-2 bg-slate-50">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 transition ${
              mobileTab === 'edit'
                ? 'border-blue-600 text-blue-700 bg-white'
                : 'border-transparent text-slate-500'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Editar Datos
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 transition ${
              mobileTab === 'preview'
                ? 'border-blue-600 text-blue-700 bg-white'
                : 'border-transparent text-slate-500'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Vista Previa en Vivo
          </button>
        </div>
      </header>

      {/* ÁREA PRINCIPAL SPLIT-SCREEN */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-5 pt-4 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* PANEL IZQUIERDO: EDITOR POR ACORDEONES */}
          <div
            className={`lg:col-span-5 xl:col-span-5 print:hidden no-print ${
              mobileTab === 'preview' ? 'hidden lg:block' : 'block'
            }`}
          >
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

          {/* PANEL DERECHO: VISTA PREVIA EN VIVO */}
          <div
            className={`lg:col-span-7 xl:col-span-7 lg:sticky lg:top-[76px] print-only-container ${
              mobileTab === 'edit' ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* Controles de zoom y hoja */}
            <div className="mb-2.5 flex items-center justify-between gap-2 px-1 print:hidden no-print">
              <span className="text-xs font-semibold text-slate-600">
                Vista Previa en Vivo ·{' '}
                <span className="text-slate-900">{paper.label}</span>
              </span>

              <div className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() =>
                    setZoomMode((z) => {
                      const curr = z === 'fit' ? autoScale : z
                      return Math.max(0.45, Number((curr - 0.1).toFixed(2)))
                    })
                  }
                  className="p-1 text-slate-500 hover:text-slate-900"
                  title="Alejar"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomMode('fit')}
                  className={`px-2 py-0.5 rounded ${
                    zoomMode === 'fit' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Ajustar ({Math.round(effectiveScale * 100)}%)
                </button>
                <button
                  type="button"
                  onClick={() => setZoomMode(1)}
                  className={`px-2 py-0.5 rounded ${
                    zoomMode === 1 ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  100%
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setZoomMode((z) => {
                      const curr = z === 'fit' ? autoScale : z
                      return Math.min(1.15, Number((curr + 0.1).toFixed(2)))
                    })
                  }
                  className="p-1 text-slate-500 hover:text-slate-900"
                  title="Acercar"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Lienzo escalado de la hoja */}
            <div
              ref={previewContainerRef}
              className="rounded-2xl border border-slate-200/90 bg-slate-200/70 p-4 overflow-auto lg:max-h-[calc(100vh-132px)] custom-scrollbar flex justify-center print-only-container"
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
          </div>
        </div>

        {/* BANNER PUBLICITARIO HORIZONTAL DISCRETO DEBAJO DE LA HERRAMIENTA */}
        <div className="mt-8">
          <AdSlot slotId={SITE_CONFIG.adsense.slots.belowTool} format="horizontal" />
        </div>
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
          showToast('Respaldo JSON restaurado correctamente.')
        }}
      />

      <DownloadSuccessModal
        isOpen={downloadModal.open}
        onClose={() => setDownloadModal({ open: false, info: null })}
        exportInfo={downloadModal.info}
        onCopyWhatsApp={handleCopyWhatsApp}
        onOpenWhatsApp={handleOpenWhatsApp}
      />
    </div>
  )
}
