import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import BzartBrandMark from './BzartBrandMark'
import Footer from './Footer'

export default function LegalLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-black">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E6E6E6]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center">
            <BzartBrandMark variant="light" showToolBadge={true} size="sm" />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black hover:bg-neutral-800 text-white text-xs font-semibold transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al Generador
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-[24px] border border-[#E6E6E6] p-6 sm:p-10">
          <div className="pb-6 border-b border-[#F1F1F1]">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-black tracking-[-0.03em]">
              {title}
            </h1>
            {subtitle && <p className="mt-2 text-sm text-[#555555]">{subtitle}</p>}
          </div>
          <div className="mt-6 space-y-6 text-sm text-[#333333] leading-relaxed">{children}</div>
        </div>
      </main>

      <Footer showAd={false} />
    </div>
  )
}
