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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4 print:hidden no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Documento descargado con éxito"
        className="w-full max-w-lg rounded-[24px] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.28)] border border-[#E6E6E6] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E6E6]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#C8E6CD] text-black flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-[#1EA64A]" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-black">
                ¡Tu documento se descargó con éxito!
              </h3>
              <p className="text-xs text-[#555555]">
                Documento listo para enviar a tu cliente, sin marcas de agua.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#E6E6E6] hover:border-black hover:bg-[#F7F7F5] text-black flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-2xl bg-[#F7F7F5] border border-[#E6E6E6] px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="font-mono-eyebrow text-[10px] text-[#666666]">
                Archivo generado ({exportInfo.format})
              </span>
              <p className="text-sm font-mono font-semibold text-black truncate mt-0.5">
                {exportInfo.filename}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#DCEEB1] text-black text-xs font-semibold shrink-0">
              Guardado en historial
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onCopyWhatsApp}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-black hover:bg-neutral-800 text-white text-xs font-semibold transition"
            >
              <Copy className="w-4 h-4" />
              Copiar resumen para WhatsApp
            </button>
            <button
              type="button"
              onClick={onOpenWhatsApp}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-[#E6E6E6] bg-[#C8E6CD]/60 hover:bg-[#C8E6CD] text-black text-xs font-semibold transition"
            >
              <MessageCircle className="w-4 h-4 text-[#1EA64A]" />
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
