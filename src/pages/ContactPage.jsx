import React, { useState } from 'react'
import { CheckCircle2, Mail, MessageSquare, Send } from 'lucide-react'
import LegalLayout from '../components/LegalLayout'
import { SITE_CONFIG } from '../utils/siteConfig'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'sugerencia', message: '' })
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    const subject = encodeURIComponent(`[${SITE_CONFIG.appName}] ${form.topic} — ${form.name}`)
    const body = encodeURIComponent(
      `Nombre: ${form.name}\nCorreo: ${form.email}\nTema: ${form.topic}\n\nMensaje:\n${form.message}`
    )
    window.location.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <LegalLayout
      title="Contacto y Sugerencias"
      subtitle="¿Encontraste un error, necesitas una nueva moneda o quieres proponer una plantilla? Escríbenos."
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5 space-y-4">
          <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#73020C]/10 text-[#73020C] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h2 className="font-heading text-sm font-bold text-[#27272A]">
              Correo electrónico directo
            </h2>
            <p className="text-xs text-[#5E6064]">
              Para soporte, sugerencias de mejoras, reportes de errores o consultas comerciales:
            </p>
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="inline-block text-sm font-bold text-[#73020C] hover:underline break-all"
            >
              {SITE_CONFIG.contactEmail}
            </a>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Tiempo de respuesta</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Leemos cada mensaje y solemos responder en un plazo de 24 a 72 horas hábiles. Por tu
              seguridad, no envíes contraseñas ni información bancaria sensible.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="md:col-span-7 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tu nombre</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ej. María González"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tu correo</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="maria@negocio.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Motivo</label>
              <select
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="Sugerencia de mejora">Sugerencia de mejora</option>
                <option value="Reporte de error">Reporte de error</option>
                <option value="Nueva moneda o país">Nueva moneda o país</option>
                <option value="Consulta general">Consulta general</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mensaje</label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Cuéntanos cómo podemos ayudarte o mejorar CotizaFácil..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#73020C] hover:bg-[#5A0209] text-white text-sm font-semibold transition"
          >
            <Send className="w-4 h-4" />
            Abrir correo y enviar mensaje
          </button>

          {sent && (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 pt-1">
              <CheckCircle2 className="w-4 h-4" /> Se preparó el mensaje en tu cliente de correo.
            </p>
          )}
        </form>
      </div>
    </LegalLayout>
  )
}
