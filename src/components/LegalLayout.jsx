import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import BzartBrandMark from './BzartBrandMark'
import Footer from './Footer'

export default function LegalLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F4F5]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center">
            <BzartBrandMark variant="light" showToolBadge={true} size="sm" />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#73020C] hover:bg-[#5A0209] text-white text-xs font-semibold transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al Generador
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-6 sm:p-10">
          <div className="pb-6 border-b border-zinc-100">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#27272A] tracking-tight">
              {title}
            </h1>
            {subtitle && <p className="mt-2 text-sm text-[#5E6064]">{subtitle}</p>}
          </div>
          <div className="mt-6 space-y-6 text-sm text-zinc-700 leading-relaxed">{children}</div>
        </div>
      </main>

      <Footer showAd={false} />
    </div>
  )
}
