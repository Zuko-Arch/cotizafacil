import React, { useEffect, useRef } from 'react'
import { SITE_CONFIG } from '../utils/siteConfig'

const FORMAT_STYLES = {
  horizontal: {
    minHeight: '96px',
    adFormat: 'horizontal',
  },
  rectangle: {
    minHeight: '120px',
    adFormat: 'rectangle',
  },
  inArticle: {
    minHeight: '104px',
    adFormat: 'fluid',
  },
}

export default function AdSlot({ slotId, format = 'horizontal', className = '' }) {
  const insRef = useRef(null)
  const cfg = FORMAT_STYLES[format] || FORMAT_STYLES.horizontal
  const isLive = Boolean(
    SITE_CONFIG.adsense.enabled &&
      SITE_CONFIG.adsense.clientId &&
      !SITE_CONFIG.adsense.clientId.includes('XXXX')
  )

  useEffect(() => {
    if (!isLive || !insRef.current) return
    try {
      if (typeof window !== 'undefined' && window.adsbygoogle) {
        window.adsbygoogle.push({})
      }
    } catch {
      // Ignorar si el bloque publicitario aún no ha inicializado
    }
  }, [isLive, slotId])

  if (!isLive) return null

  return (
    <aside
      aria-label="Espacio publicitario"
      className={`print:hidden no-print w-full flex flex-col items-center justify-center ${className}`}
    >
      <div
        className="w-full max-w-4xl rounded-xl border border-zinc-200/90 bg-zinc-100/80 px-4 py-2.5 flex flex-col items-center justify-center text-center"
        style={{ minHeight: cfg.minHeight }}
      >
        <span className="text-[10px] font-medium uppercase tracking-widest text-slate-400 mb-1">
          Publicidad
        </span>

        <ins
          ref={insRef}
          className="adsbygoogle block w-full"
          style={{ display: 'block', minHeight: '72px' }}
          data-ad-client={SITE_CONFIG.adsense.clientId}
          data-ad-slot={slotId}
          data-ad-format={cfg.adFormat}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  )
}
