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
    <footer className="print:hidden no-print bg-[#27272A] text-zinc-300 border-t border-zinc-800">
      {adsActive && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
          <AdSlot slotId={SITE_CONFIG.adsense.slots.footerBanner} format="horizontal" />
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-zinc-700/70">
          <div className="md:col-span-5 space-y-3">
            <Link to="/" className="inline-block">
              <BzartBrandMark variant="dark" showToolBadge={true} size="sm" />
            </Link>
            <p className="text-[11px] font-medium tracking-wide text-[#F7B718]">
              {SITE_CONFIG.brandSlogan}
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              Herramientas digitales gratuitas de <strong>{SITE_CONFIG.brandName}</strong> para
              emprendedores, freelancers y empresas. Crea cotizaciones, presupuestos y recibos
              profesionales sin marcas de agua.
            </p>
            <p className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> Gratis, privado y sin marcas de agua
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-white">
              Herramienta
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link to="/" className="hover:text-[#F7B718] transition">
                  Crear Cotización Gratis
                </Link>
              </li>
              <li>
                <Link to="/acerca" className="hover:text-[#F7B718] transition">
                  Acerca de BZart Web
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="hover:text-[#F7B718] transition">
                  Contacto y Sugerencias
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-white">
              Legal y Transparencia
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link to="/privacidad" className="hover:text-[#F7B718] transition">
                  Política de Privacidad y Cookies
                </Link>
              </li>
              <li>
                <Link to="/terminos" className="hover:text-[#F7B718] transition">
                  Términos y Condiciones de Uso
                </Link>
              </li>
            </ul>
            {SITE_CONFIG.contactEmail ? (
              <p className="text-[11px] text-zinc-400 pt-1">
                Contacto: <span className="text-zinc-200">{SITE_CONFIG.contactEmail}</span>
              </p>
            ) : (
              <p className="text-[11px] text-zinc-400 pt-1">
                ¿Dudas o sugerencias?{' '}
                <Link to="/contacto" className="text-zinc-200 hover:text-[#F7B718] underline">
                  Escríbenos aquí
                </Link>
              </p>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-400">
          <p>
            © {year} {SITE_CONFIG.brandName} · {SITE_CONFIG.toolName}. Todos los derechos
            reservados.
          </p>
          <p>Herramientas digitales gratuitas para emprendedores</p>
        </div>
      </div>
    </footer>
  )
}
