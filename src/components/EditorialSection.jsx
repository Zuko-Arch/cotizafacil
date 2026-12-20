import React, { useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  Cloud,
  FileSpreadsheet,
  FileText,
  Lock,
  Palette,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { SITE_CONFIG } from '../utils/siteConfig'
import AdSlot from './AdSlot'

const STEPS = [
  {
    number: '01',
    title: 'Sube tu logotipo y personaliza tu marca',
    text: 'Arrastra tu logo en PNG, JPG, WEBP o SVG. El sistema extrae automáticamente los colores de tu marca y recomienda el mejor contraste de lectura para un acabado impecable.',
  },
  {
    number: '02',
    title: 'Completa los datos de tu empresa y cliente',
    text: 'Ingresa tu información comercial, título del proyecto, folio correlativo y días de vigencia. Los datos de tu empresa se conservan listos para tus próximas cotizaciones.',
  },
  {
    number: '03',
    title: 'Detalla productos, servicios y extras opcionales',
    text: 'Agrega cantidades, precios, descuentos por concepto, fotografías de referencia y marca servicios adicionales como "Opcional" para ofrecer mejoras sin alterar el total principal.',
  },
  {
    number: '04',
    title: 'Descarga en PDF, Word o Excel y comparte por WhatsApp',
    text: 'Obtén un PDF limpio sin marcas de agua, un documento Word (.docx) editable o una hoja de cálculo Excel (.xlsx) con fórmulas listas. También puedes copiar el resumen comercial para WhatsApp en un clic.',
  },
]

const FAQS = [
  {
    q: '¿BZart Web — Cotiza es realmente gratis e ilimitado?',
    a: 'Sí. Puedes crear y descargar todas las cotizaciones, presupuestos, facturas proforma y recibos que necesites sin marcas de agua, sin límites mensuales y sin pagos ocultos.',
  },
  {
    q: '¿Necesito registrarme para crear una cotización?',
    a: 'No es obligatorio. Puedes abrir la herramienta y generar tus documentos al instante sin crear cuenta. Si deseas guardar tu historial y acceder a tus cotizaciones desde cualquier computadora o teléfono, puedes iniciar sesión gratis.',
  },
  {
    q: '¿Los archivos de Word (.docx) y Excel (.xlsx) son editables?',
    a: 'Totalmente. El archivo Word (.docx) conserva tu logotipo, firma digital, colores corporativos y tablas editables. El archivo Excel (.xlsx) incluye fórmulas automáticas de multiplicación y suma, separando los conceptos opcionales para evitar errores en tus totales.',
  },
  {
    q: '¿Cómo accedo a mis cotizaciones desde otro dispositivo?',
    a: 'Tienes dos opciones muy sencillas: iniciar sesión con tu cuenta gratuita para mantener tus documentos sincronizados automáticamente, o descargar una copia de seguridad desde el menú "Historial" e importarla cuando quieras.',
  },
  {
    q: '¿Funciona con monedas e impuestos de Latinoamérica, Estados Unidos y España?',
    a: 'Sí. Incluye 20 divisas (USD, EUR, MXN, COP, ARS, CLP, PEN, GTQ, SVC, HNL, NIO, CRC, PAB, DOP, BOB, PYG, UYU, VES, BRL y GBP), etiqueta fiscal personalizable (NIT, DUI, RFC, RUC, RUT, CUIT, CIF) y cálculo de impuestos global, por concepto o exento.',
  },
  {
    q: '¿Qué tipos de documentos comerciales puedo generar?',
    a: 'En la barra superior puedes alternar en un clic entre Cotización, Presupuesto, Factura Proforma y Recibo, adaptando automáticamente el título y el prefijo del folio.',
  },
]

export default function EditorialSection() {
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <section className="print:hidden no-print bg-white border-t border-slate-200 mt-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-14">
        {/* Guía paso a paso */}
        <div>
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#73020C]/10 text-[#73020C] text-xs font-bold uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5" /> Guía práctica para emprendedores · BZart Web
            </span>
            <h2 className="font-heading mt-3 text-2xl sm:text-3xl font-extrabold text-[#27272A] tracking-tight">
              Cómo crear una cotización profesional paso a paso
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#5E6064] leading-relaxed">
              Una propuesta comercial clara, ordenada y alineada con tu identidad visual transmite
              confianza desde el primer vistazo y facilita la aprobación de tus clientes:
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {STEPS.map((step) => (
              <article
                key={step.number}
                className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50/60 hover:bg-white hover:shadow-md transition"
              >
                <span className="inline-block text-xs font-mono font-extrabold text-[#73020C] bg-[#73020C]/10 px-2.5 py-1 rounded-lg">
                  PASO {step.number}
                </span>
                <h3 className="font-heading mt-3 text-base font-bold text-[#27272A]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#5E6064] leading-relaxed">{step.text}</p>
              </article>
            ))}
          </div>

          {/* Checklist de elementos clave */}
          <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-[#27272A] via-[#27272A] to-[#73020C] text-white border border-zinc-800">
            <h3 className="font-heading text-lg font-bold">
              ¿Qué elementos no pueden faltar en una cotización efectiva?
            </h3>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs sm:text-sm text-zinc-200">
              {[
                'Folio único y fecha de vigencia para dar claridad sobre tus precios.',
                'Desglose transparente por unidad, cantidad, precio unitario y descuentos.',
                'Separación clara de impuestos aplicables (IVA, IGV, ITBIS) o exención.',
                'Servicios opcionales separados del total para presentar alternativas.',
                'Condiciones de pago, tiempos de entrega y datos bancarios visibles.',
                'Firma digital o sello junto al espacio de aceptación del cliente.',
              ].map((tip, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#F7B718] shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Espacio publicitario intermedio (se muestra solo cuando anuncios están activos) */}
        <AdSlot slotId={SITE_CONFIG.adsense.slots.betweenEditorial} format="inArticle" />

        {/* Ventajas pensadas para negocios */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wide">
              <ShieldCheck className="w-3.5 h-3.5" /> Diseñado para emprendedores y negocios
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#27272A] tracking-tight">
              Agilidad, privacidad y presentación ejecutiva en un solo lugar
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              En <strong>BZart Web</strong> creamos herramientas prácticas para que dediques menos
              tiempo a formatear documentos y más tiempo a cerrar ventas con una imagen impecable.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Trabaja al instante sin trámites complicados, personaliza cada detalle con los colores
              de tu logotipo y, cuando quieras llevar tu catálogo e historial contigo, inicia sesión
              en tu cuenta gratuita para consultarlos desde cualquier dispositivo.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {[
              {
                icon: Lock,
                title: 'Uso inmediato',
                desc: 'Empieza a cotizar al instante, sin bloqueos ni marcas de agua.',
              },
              {
                icon: Cloud,
                title: 'Acceso multi-equipo',
                desc: 'Inicia sesión cuando quieras para consultar tus documentos donde estés.',
              },
              {
                icon: Palette,
                title: 'Identidad de marca',
                desc: 'Extrae la paleta de tu logo y adapta la cabecera automáticamente.',
              },
              {
                icon: FileSpreadsheet,
                title: 'PDF, Word y Excel',
                desc: 'Descarga en formatos listos para enviar o seguir editando.',
              },
            ].map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.title}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#103B58]/10 text-[#103B58] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-heading text-xs font-bold text-[#27272A]">{card.title}</h3>
                  <p className="text-[11px] text-[#5E6064] leading-relaxed">{card.desc}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Preguntas Frecuentes (Acordeón) */}
        <div>
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#73020C]">
              <FileText className="w-3.5 h-3.5" /> Preguntas Frecuentes
            </span>
            <h2 className="font-heading mt-2 text-2xl sm:text-3xl font-extrabold text-[#27272A] tracking-tight">
              Dudas comunes sobre BZart Web — Cotiza
            </h2>
          </div>

          <div className="mt-6 space-y-2.5">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-zinc-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-zinc-50 transition"
                  >
                    <span className="text-sm font-bold text-[#27272A]">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#73020C]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
