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
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-40 rounded-2xl border border-zinc-200 bg-white/95 backdrop-blur-md shadow-2xl p-4 print:hidden no-print"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#73020C]/10 text-[#73020C] flex items-center justify-center shrink-0 mt-0.5">
            <Cookie className="w-5 h-5" />
          </div>
          <div className="text-xs text-[#5E6064] leading-relaxed">
            <p className="font-bold text-[#27272A] flex items-center gap-1.5">
              Privacidad y Cookies
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            </p>
            <p className="mt-0.5">
              Tus cotizaciones se guardan <strong>solo en tu navegador</strong> y nunca salen de tu
              dispositivo. Usamos cookies propias y de terceros (como Google AdSense) para mantener
              esta herramienta 100% gratuita. Lee nuestra{' '}
              <Link to="/privacidad" className="text-[#73020C] font-semibold hover:underline">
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
            className="px-3.5 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-[#27272A] transition"
          >
            Solo esenciales
          </button>
          <button
            type="button"
            onClick={() => handleChoice('all')}
            className="px-4 py-2 rounded-xl bg-[#73020C] hover:bg-[#5A0209] text-xs font-semibold text-white transition shadow-xs"
          >
            Aceptar todas
          </button>
        </div>
      </div>
    </div>
  )
}
