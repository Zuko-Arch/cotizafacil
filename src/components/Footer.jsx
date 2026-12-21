import React from 'react'
import { ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SITE_CONFIG } from '../utils/siteConfig'
import AdSlot from './AdSlot'
import BzartBrandMark from './BzartBrandMark'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer({ showAd = true }) {
  const year = CURRENT_YEAR
  const adsActive = Boolean(
    showAd &&
      SITE_CONFIG.adsense.enabled &&
      SITE_CONFIG.adsense.clientId &&
      !SITE_CONFIG.adsense.clientId.includes('XXXX')
  )

  return (
    <footer className="print:hidden no-print bg-black text-neutral-300 border-t border-white/10">
      {adsActive && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
          <AdSlot slotId={SITE_CONFIG.adsense.slots.footerBanner} format="horizontal" />
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
          <div className="md:col-span-5 space-y-3.5">
            <Link to="/" className="inline-block">
              <BzartBrandMark variant="dark" showToolBadge={true} size="sm" />
            </Link>
            <p className="text-xs font-medium tracking-wide text-[#DCEEB1]">
              {SITE_CONFIG.brandSlogan}
            </p>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
              Herramientas digitales gratuitas de{' '}
              <strong className="text-white">{SITE_CONFIG.brandName}</strong> para emprendedores,
              freelancers y empresas. Crea cotizaciones, presupuestos y recibos profesionales sin
              marcas de agua.
            </p>
            <p className="inline-flex items-center gap-1.5 text-[11px] text-[#C8E6CD] font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> Gratis, privado y sin marcas de agua
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-mono-eyebrow text-[11px] text-neutral-400">HERRAMIENTA</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="text-white/90 hover:text-[#C5B0F4] transition">
                  Crear Cotización Gratis
                </Link>
              </li>
              <li>
                <Link to="/acerca" className="text-white/90 hover:text-[#C5B0F4] transition">
                  Acerca de BZart Web
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="text-white/90 hover:text-[#C5B0F4] transition">
                  Contacto y Sugerencias
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-mono-eyebrow text-[11px] text-neutral-400">
              LEGAL Y TRANSPARENCIA
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/privacidad" className="text-white/90 hover:text-[#C5B0F4] transition">
                  Política de Privacidad y Cookies
                </Link>
              </li>
              <li>
                <Link to="/terminos" className="text-white/90 hover:text-[#C5B0F4] transition">
                  Términos y Condiciones de Uso
                </Link>
              </li>
            </ul>
            {SITE_CONFIG.contactEmail ? (
              <p className="text-[11px] text-neutral-400 pt-1">
                Contacto: <span className="text-white">{SITE_CONFIG.contactEmail}</span>
              </p>
            ) : (
              <p className="text-[11px] text-neutral-400 pt-1">
                ¿Dudas o sugerencias?{' '}
                <Link to="/contacto" className="text-white hover:text-[#C5B0F4] underline">
                  Escríbenos aquí
                </Link>
              </p>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-neutral-400">
          <p>
            © {year} {SITE_CONFIG.brandName} · {SITE_CONFIG.toolName}. Todos los derechos
            reservados.
          </p>
          <p className="font-mono-eyebrow text-[10px]">BZART WEB · STUDIO</p>
        </div>
      </div>
    </footer>
  )
}
