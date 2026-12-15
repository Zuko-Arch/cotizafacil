import React from 'react'
import { ArrowLeft, FileCheck2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SITE_CONFIG } from '../utils/siteConfig'
import Footer from './Footer'

export default function LegalLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2 font-extrabold text-slate-900">
            <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <FileCheck2 className="w-4 h-4" />
            </span>
            <span>{SITE_CONFIG.appName}</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al Generador
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-10">
          <div className="pb-6 border-b border-slate-100">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {title}
            </h1>
            {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
          </div>
          <div className="mt-6 space-y-6 text-sm text-slate-700 leading-relaxed">{children}</div>
        </div>
      </main>

      <Footer showAd={false} />
    </div>
  )
}
