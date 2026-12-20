import React from 'react'
import { CheckCircle2, Copy, MessageCircle, X } from 'lucide-react'
import { SITE_CONFIG } from '../utils/siteConfig'
import AdSlot from './AdSlot'

export default function DownloadSuccessModal({
  isOpen,
  onClose,
  exportInfo,
  onCopyWhatsApp,
  onOpenWhatsApp,
}) {
  if (!isOpen || !exportInfo) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 print:hidden no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Documento descargado con éxito"
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                ¡Tu documento se descargó con éxito!
              </h3>
              <p className="text-xs text-slate-500">
                Documento listo para enviar a tu cliente, sin marcas de agua.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] uppercase font-semibold text-slate-400">
                Archivo generado ({exportInfo.format})
              </span>
              <p className="text-sm font-mono font-semibold text-slate-800 truncate">
                {exportInfo.filename}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold shrink-0">
              Guardado en historial
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onCopyWhatsApp}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
            >
              <Copy className="w-4 h-4" />
              Copiar resumen para WhatsApp
            </button>
            <button
              type="button"
              onClick={onOpenWhatsApp}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition"
            >
              <MessageCircle className="w-4 h-4" />
              Abrir WhatsApp
            </button>
          </div>

          {/* Espacio discreto de anuncio dentro del modal de confirmación */}
          <AdSlot
            slotId={SITE_CONFIG.adsense.slots.downloadModal}
            format="rectangle"
            className="pt-1"
          />
        </div>
      </div>
    </div>
  )
}
