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
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-40 rounded-2xl border border-[#E6E6E6] bg-white/95 backdrop-blur-md shadow-[0_16px_44px_rgba(0,0,0,0.14)] p-4 print:hidden no-print"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F4ECD6] text-black flex items-center justify-center shrink-0 mt-0.5">
            <Cookie className="w-5 h-5" />
          </div>
          <div className="text-xs text-[#555555] leading-relaxed">
            <p className="font-bold text-black flex items-center gap-1.5">
              Privacidad y Cookies
              <ShieldCheck className="w-3.5 h-3.5 text-[#1EA64A]" />
            </p>
            <p className="mt-0.5">
              Utilizamos cookies esenciales para el funcionamiento del sitio y cookies publicitarias
              para mantener esta herramienta gratuita para todos. Consulta nuestra{' '}
              <Link to="/privacidad" className="text-black font-semibold underline underline-offset-2">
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
            className="px-4 py-2 rounded-full border border-[#E6E6E6] bg-white hover:border-black hover:bg-[#F7F7F5] text-xs font-semibold text-black transition"
          >
            Solo esenciales
          </button>
          <button
            type="button"
            onClick={() => handleChoice('all')}
            className="px-4 py-2 rounded-full bg-black hover:bg-neutral-800 text-xs font-semibold text-white transition"
          >
            Aceptar todas
          </button>
        </div>
      </div>
    </div>
  )
}
