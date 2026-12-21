import React, { useRef, useState } from 'react'
import {
  Briefcase,
  Copy,
  Database,
  Download,
  FilePlus2,
  FolderOpen,
  History,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { saveAs } from 'file-saver'
import { calculateQuoteTotals, formatMoney, formatReadableDate } from '../utils/calculations'
import { QUOTE_STATUSES } from '../utils/constants'
import { buildBackupJson, importBackupJson } from '../utils/storage'

export default function HistoryModal({
  isOpen,
  onClose,
  history,
  services,
  profile,
  onLoadQuote,
  onConvertQuote,
  onUpdateStatus,
  onDeleteQuote,
  onSaveServices,
  onBackupRestored,
}) {
  const [activeTab, setActiveTab] = useState('history') // 'history' | 'services' | 'backup'
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [newService, setNewService] = useState({
    description: '',
    details: '',
    unit: 'Unidad',
    unitPrice: 0,
    taxRate: 13,
  })
  const [backupMsg, setBackupMsg] = useState({ type: '', text: '' })
  const importRef = useRef(null)

  if (!isOpen) return null

  const currency = profile?.design?.currency || 'USD'
  const showDecimals = profile?.design?.showDecimals !== false

  const filteredHistory = history.filter((q) => {
    const matchesStatus = statusFilter === 'all' || (q.status || 'borrador') === statusFilter
    const needle = search.trim().toLowerCase()
    if (!needle) return matchesStatus
    const hay = [q.folio, q.projectTitle, q.client?.name, q.documentType]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return matchesStatus && hay.includes(needle)
  })

  const handleExportJson = async () => {
    setBackupMsg({ type: '', text: '' })
    try {
      const payload = await buildBackupJson()
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      })
      const dateStr = new Date().toISOString().slice(0, 10)
      saveAs(blob, `bzart_cotiza_respaldo_${dateStr}.json`)
      setBackupMsg({
        type: 'success',
        text: 'Copia de seguridad descargada con los datos de tu empresa, servicios e historial.',
      })
    } catch {
      setBackupMsg({ type: 'error', text: 'No se pudo generar la copia de seguridad.' })
    }
  }

  const handleImportJson = (file) => {
    if (!file) return
    setBackupMsg({ type: '', text: '' })
    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const parsed = JSON.parse(e.target?.result)
        const restored = await importBackupJson(parsed)
        onBackupRestored(restored)
        setBackupMsg({
          type: 'success',
          text: `Respaldo restaurado correctamente (${restored.history.length} documentos y ${restored.services.length} servicios).`,
        })
      } catch (err) {
        setBackupMsg({
          type: 'error',
          text: err?.message || 'El archivo seleccionado no es una copia de seguridad válida.',
        })
      }
    }
    reader.readAsText(file)
  }

  const handleAddService = (e) => {
    e.preventDefault()
    if (!newService.description.trim()) return
    const item = {
      ...newService,
      id: `srv_${Date.now()}`,
      unitPrice: Number(newService.unitPrice) || 0,
      taxRate: Number(newService.taxRate) || 0,
    }
    onSaveServices([item, ...services])
    setNewService({ description: '', details: '', unit: 'Unidad', unitPrice: 0, taxRate: 13 })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4 print:hidden no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] rounded-[24px] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.28)] border border-[#E6E6E6] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-[#E6E6E6] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-black">
              Mis Documentos y Servicios
            </h2>
            <p className="text-xs text-[#555555]">
              Consulta tus cotizaciones guardadas, administra tus servicios frecuentes y descarga copias de seguridad.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#E6E6E6] hover:border-black hover:bg-[#F7F7F5] text-black flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pestañas */}
        <div className="px-6 pt-3 border-b border-[#E6E6E6] flex gap-2 bg-[#F7F7F5]">
          {[
            { id: 'history', label: `Historial (${history.length})`, icon: History },
            { id: 'services', label: `Mis Servicios (${services.length})`, icon: Briefcase },
            { id: 'backup', label: 'Copia de seguridad', icon: Database },
          ].map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 transition ${
                  active
                    ? 'border-black text-black bg-white rounded-t-xl'
                    : 'border-transparent text-[#555555] hover:text-black'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Contenido */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {/* TAB 1: HISTORIAL */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar por folio, cliente o proyecto..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="all">Todos los estados</option>
                  {QUOTE_STATUSES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              {filteredHistory.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-xl">
                  <FolderOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700">
                    No hay documentos guardados aún
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Al guardar o descargar una cotización, aparecerá aquí automáticamente.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredHistory.map((q) => {
                    const totals = calculateQuoteTotals(q)
                    const statusObj =
                      QUOTE_STATUSES.find((s) => s.id === (q.status || 'borrador')) ||
                      QUOTE_STATUSES[0]
                    return (
                      <div
                        key={q.id}
                        className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-mono font-bold text-black bg-[#C5B0F4]/50 px-2.5 py-0.5 rounded-full">
                              {q.folio}
                            </span>
                            <span className="text-[11px] font-semibold uppercase text-slate-500">
                              {q.documentType}
                            </span>
                            <select
                              value={q.status || 'borrador'}
                              onChange={(e) => onUpdateStatus(q.id, e.target.value)}
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border-0 cursor-pointer ${statusObj.color}`}
                            >
                              {QUOTE_STATUSES.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <p className="text-sm font-bold text-slate-900 mt-1 truncate">
                            {q.client?.name || 'Cliente sin nombre'}
                            {q.projectTitle ? ` — ${q.projectTitle}` : ''}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Fecha: {formatReadableDate(q.date)} · Total:{' '}
                            <strong className="text-slate-800">
                              {formatMoney(totals.total, currency, showDecimals)}
                            </strong>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onLoadQuote(q)
                              onClose()
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-black hover:bg-neutral-800 text-white text-xs font-semibold transition"
                          >
                            Abrir
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onConvertQuote(q, 'FACTURA PROFORMA')
                              onClose()
                            }}
                            title="Duplicar como Factura Proforma"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition"
                          >
                            <Copy className="w-3.5 h-3.5" /> Proforma
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onConvertQuote(q, 'RECIBO')
                              onClose()
                            }}
                            title="Convertir en Recibo de pago"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition"
                          >
                            <FilePlus2 className="w-3.5 h-3.5" /> Recibo
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteQuote(q.id)}
                            title="Eliminar del historial"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SERVICIOS FRECUENTES */}
          {activeTab === 'services' && (
            <div className="space-y-4">
              <form
                onSubmit={handleAddService}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <p className="text-xs font-bold text-slate-800">
                  Agregar nuevo producto o servicio frecuente
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    required
                    value={newService.description}
                    onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                    placeholder="Nombre del servicio o producto"
                    className="sm:col-span-5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={newService.unit}
                    onChange={(e) => setNewService({ ...newService, unit: e.target.value })}
                    placeholder="Unidad (Horas, Paquete...)"
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newService.unitPrice}
                    onChange={(e) => setNewService({ ...newService, unitPrice: e.target.value })}
                    placeholder="Precio"
                    className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-full bg-black hover:bg-neutral-800 text-white text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir
                  </button>
                </div>
                <input
                  type="text"
                  value={newService.details}
                  onChange={(e) => setNewService({ ...newService, details: e.target.value })}
                  placeholder="Descripción breve opcional (aparece debajo del título)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </form>

              {services.length === 0 ? (
                <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-xl">
                  <Briefcase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700">
                    Aún no tienes servicios guardados
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Agrega arriba tus productos o servicios habituales para insertarlos con un clic en tus cotizaciones.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {services.map((srv) => (
                    <div
                      key={srv.id}
                      className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900">{srv.description}</p>
                        {srv.details && (
                          <p className="text-[11px] text-slate-500 truncate">{srv.details}</p>
                        )}
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          {srv.unit} ·{' '}
                          <strong>{formatMoney(srv.unitPrice, currency, showDecimals)}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSaveServices(services.filter((s) => s.id !== srv.id))}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Eliminar servicio"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: COPIA DE SEGURIDAD */}
          {activeTab === 'backup' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#F4ECD6] p-4 text-xs text-black leading-relaxed">
                <strong>Tus documentos siempre contigo.</strong> Puedes descargar un archivo de
                copia de seguridad con los datos de tu empresa, logotipo, catálogo de servicios e
                historial para guardarlo en tu equipo o restaurarlo en otro dispositivo cuando lo
                necesites.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-[#E6E6E6] bg-white space-y-3">
                  <h3 className="text-sm font-bold text-black">Descargar copia de seguridad</h3>
                  <p className="text-xs text-[#555555]">
                    Guarda un archivo con los datos de tu empresa, logotipo, firma, servicios
                    frecuentes y tus {history.length} documentos guardados.
                  </p>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-black hover:bg-neutral-800 text-white text-xs font-semibold transition"
                  >
                    <Download className="w-4 h-4" />
                    Descargar copia
                  </button>
                </div>

                <div className="p-4 rounded-2xl border border-[#E6E6E6] bg-white space-y-3">
                  <h3 className="text-sm font-bold text-black">Restaurar copia de seguridad</h3>
                  <p className="text-xs text-[#555555]">
                    Carga un archivo de respaldo descargado anteriormente desde BZart Web — Cotiza.
                  </p>
                  <input
                    ref={importRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      handleImportJson(e.target.files?.[0])
                      e.target.value = ''
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => importRef.current?.click()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-[#E6E6E6] hover:border-black hover:bg-[#F7F7F5] text-black text-xs font-semibold transition"
                  >
                    <Upload className="w-4 h-4" />
                    Seleccionar archivo
                  </button>
                </div>
              </div>

              {backupMsg.text && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium ${
                    backupMsg.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border border-rose-200 text-rose-800'
                  }`}
                >
                  {backupMsg.text}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
