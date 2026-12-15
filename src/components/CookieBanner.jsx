import React, { useState } from 'react'
import { Cookie, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getCookieConsent, setCookieConsent } from '../utils/storage'

export default function CookieBanner() {
  const [visible, setVisible] = useState(() => !getCookieConsent())

  if (!visible) return null

  const handleChoice = (choice) => {
    setCookieConsent(choice)
    setVisible(false)
  }

  return (
    <div
      role="dialog"
      aria-label="Consentimiento de cookies"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md shadow-2xl p-4 sm:px-5 sm:py-4 print:hidden no-print"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
            <Cookie className="w-5 h-5" />
          </div>
          <div className="text-xs text-slate-600 leading-relaxed">
            <p className="font-bold text-slate-900 flex items-center gap-1.5">
              Privacidad y Cookies
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            </p>
            <p className="mt-0.5">
              Tus cotizaciones se guardan <strong>solo en tu navegador</strong> y nunca salen de tu
              dispositivo. Usamos cookies propias y de terceros (como Google AdSense) para mantener
              esta herramienta 100% gratuita. Lee nuestra{' '}
              <Link to="/privacidad" className="text-blue-600 font-semibold hover:underline">
                Política de Privacidad
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleChoice('essential')}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
          >
            Solo esenciales
          </button>
          <button
            type="button"
            onClick={() => handleChoice('all')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition shadow-xs"
          >
            Aceptar todas
          </button>
        </div>
      </div>
    </div>
  )
}
