import React from 'react'
import { FileCheck2, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SITE_CONFIG } from '../utils/siteConfig'
import AdSlot from './AdSlot'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer({ showAd = true }) {
  const year = CURRENT_YEAR

  return (
    <footer className="print:hidden no-print bg-slate-900 text-slate-300 border-t border-slate-800">
      {showAd && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
          <AdSlot slotId={SITE_CONFIG.adsense.slots.footerBanner} format="horizontal" />
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-800">
          <div className="md:col-span-5 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2 text-white font-extrabold text-lg">
              <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <FileCheck2 className="w-4 h-4 text-white" />
              </span>
              {SITE_CONFIG.appName}
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Generador gratuito e ilimitado de cotizaciones, presupuestos, facturas proforma y
              recibos profesionales. Procesamiento 100% local en tu navegador, sin marcas de agua.
            </p>
            <p className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> Privacidad Local-First · Tus datos no salen de tu equipo
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Herramienta</h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link to="/" className="hover:text-white transition">
                  Crear Cotización Gratis
                </Link>
              </li>
              <li>
                <Link to="/acerca" className="hover:text-white transition">
                  Acerca del Proyecto
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="hover:text-white transition">
                  Contacto y Sugerencias
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Legal y Transparencia
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link to="/privacidad" className="hover:text-white transition">
                  Política de Privacidad y Cookies
                </Link>
              </li>
              <li>
                <Link to="/terminos" className="hover:text-white transition">
                  Términos y Condiciones de Uso
                </Link>
              </li>
            </ul>
            <p className="text-[11px] text-slate-500 pt-1">
              Contacto: <span className="text-slate-300">{SITE_CONFIG.contactEmail}</span>
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>
            © {year} {SITE_CONFIG.appName}. Todos los derechos reservados.
          </p>
          <p>Hecho para emprendedores, freelancers y PyMEs · 100% Client-Side</p>
        </div>
      </div>
    </footer>
  )
}
