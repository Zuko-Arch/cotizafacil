import React, { useEffect, useRef } from 'react'
import { SITE_CONFIG } from '../utils/siteConfig'

const FORMAT_STYLES = {
  horizontal: {
    minHeight: '96px',
    label: 'Banner Horizontal Responsivo (728×90 / Auto)',
    adFormat: 'horizontal',
  },
  rectangle: {
    minHeight: '120px',
    label: 'Anuncio Rectangular Discreto (336×120 / Auto)',
    adFormat: 'rectangle',
  },
  inArticle: {
    minHeight: '104px',
    label: 'Anuncio In-Article (Responsivo)',
    adFormat: 'fluid',
  },
}

/**
 * Componente de anuncio no invasivo:
 * - Reserva `min-height` fijo para evitar saltos de pantalla (CLS = 0).
 * - Se oculta por completo al imprimir o exportar PDF (`print:hidden no-print`).
 * - Mientras AdSense no esté activado en `siteConfig.js`, muestra un placeholder limpio.
 */
export default function AdSlot({ slotId, format = 'horizontal', className = '' }) {
  const insRef = useRef(null)
  const cfg = FORMAT_STYLES[format] || FORMAT_STYLES.horizontal
  const isLive = Boolean(SITE_CONFIG.adsense.enabled && SITE_CONFIG.adsense.clientId)

  useEffect(() => {
    if (!isLive || !insRef.current) return
    try {
      if (typeof window !== 'undefined' && window.adsbygoogle) {
        window.adsbygoogle.push({})
      }
    } catch {
      // Ignorar si AdSense aún no ha cargado el script externo
    }
  }, [isLive, slotId])

  return (
    <aside
      aria-label="Espacio publicitario"
      className={`print:hidden no-print w-full flex flex-col items-center justify-center ${className}`}
    >
      <div
        className="w-full max-w-4xl rounded-xl border border-slate-200/90 bg-slate-100/70 px-4 py-2.5 flex flex-col items-center justify-center text-center"
        style={{ minHeight: cfg.minHeight }}
      >
        <span className="text-[10px] font-medium uppercase tracking-widest text-slate-400 mb-1">
          Publicidad
        </span>

        {isLive ? (
          <ins
            ref={insRef}
            className="adsbygoogle block w-full"
            style={{ display: 'block', minHeight: '72px' }}
            data-ad-client={SITE_CONFIG.adsense.clientId}
            data-ad-slot={slotId}
            data-ad-format={cfg.adFormat}
            data-full-width-responsive="true"
          />
        ) : (
          <div className="w-full py-2 px-3 rounded-lg border border-dashed border-slate-300 bg-white/70 text-xs text-slate-500">
            <p className="font-medium text-slate-600">{cfg.label}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Slot <code className="text-slate-600">{slotId}</code> · Actívalo en{' '}
              <code className="text-slate-600">src/utils/siteConfig.js</code> al recibir aprobación de Google AdSense
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}
