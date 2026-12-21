import React, { useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  Cloud,
  FileSpreadsheet,
  Lock,
  Palette,
} from 'lucide-react'
import { SITE_CONFIG } from '../utils/siteConfig'
import AdSlot from './AdSlot'

const STEPS = [
  {
    number: '01',
    bg: '#DCEEB1',
    title: 'Sube tu logotipo y personaliza tu marca',
    text: 'Arrastra tu logo en PNG, JPG, WEBP o SVG. El sistema extrae automáticamente los colores de tu marca y recomienda el mejor contraste de lectura para un acabado impecable.',
  },
  {
    number: '02',
    bg: '#C5B0F4',
    title: 'Completa los datos de tu empresa y cliente',
    text: 'Ingresa tu información comercial, título del proyecto, folio correlativo y días de vigencia. Los datos de tu empresa se conservan listos para tus próximas cotizaciones.',
  },
  {
    number: '03',
    bg: '#F4ECD6',
    title: 'Detalla productos, servicios y extras opcionales',
    text: 'Agrega cantidades, precios, descuentos por concepto, fotografías de referencia y marca servicios adicionales como "Opcional" para ofrecer mejoras sin alterar el total principal.',
  },
  {
    number: '04',
    bg: '#C8E6CD',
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
    <section className="print:hidden no-print bg-white border-t border-[#E6E6E6]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-20">
        {/* Guía paso a paso con bloques pastel característicos del sistema Figma */}
        <div>
          <div className="max-w-2xl">
            <span className="font-mono-eyebrow inline-block px-3 py-1 rounded-full bg-[#F7F7F5] border border-[#E6E6E6] text-[11px] text-black">
              GUÍA PRÁCTICA · BZART WEB
            </span>
            <h2 className="font-heading mt-4 text-3xl sm:text-4xl font-bold text-black tracking-[-0.03em] leading-[1.1]">
              Cómo crear una cotización profesional paso a paso
            </h2>
            <p className="mt-3 text-base text-[#555555] leading-relaxed">
              Una propuesta comercial clara, ordenada y alineada con tu identidad visual transmite
              confianza desde el primer vistazo y facilita la aprobación de tus clientes.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
            {STEPS.map((step) => (
              <article
                key={step.number}
                className="p-6 sm:p-7 rounded-[24px] text-black flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                style={{ backgroundColor: step.bg }}
              >
                <div>
                  <span className="font-mono-eyebrow inline-block text-[11px] font-semibold bg-white/80 text-black px-3 py-1 rounded-full">
                    PASO {step.number}
                  </span>
                  <h3 className="font-heading mt-4 text-xl font-bold text-black tracking-[-0.025em] leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-black/80 leading-relaxed">{step.text}</p>
                </div>
              </article>
            ))}
          </div>

          {/* Bloque Checklist en Negro Puro Inverso (Figma Inverse Canvas) */}
          <div className="mt-6 p-7 sm:p-9 rounded-[24px] bg-black text-white">
            <span className="font-mono-eyebrow text-[10px] text-[#DCEEB1]">
              CHECKLIST COMERCIAL
            </span>
            <h3 className="font-heading text-xl sm:text-2xl font-bold tracking-[-0.025em] mt-2">
              ¿Qué elementos no pueden faltar en una cotización efectiva?
            </h3>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-neutral-300">
              {[
                'Folio único y fecha de vigencia para dar claridad sobre tus precios.',
                'Desglose transparente por unidad, cantidad, precio unitario y descuentos.',
                'Separación clara de impuestos aplicables (IVA, IGV, ITBIS) o exención.',
                'Servicios opcionales separados del total para presentar alternativas.',
                'Condiciones de pago, tiempos de entrega y datos bancarios visibles.',
                'Firma digital o sello junto al espacio de aceptación del cliente.',
              ].map((tip, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#DCEEB1] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Espacio publicitario intermedio (visible únicamente cuando anuncios están activos) */}
        <AdSlot slotId={SITE_CONFIG.adsense.slots.betweenEditorial} format="inArticle" />

        {/* Ventajas pensadas para emprendedores */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="font-mono-eyebrow inline-block px-3 py-1 rounded-full bg-[#C8E6CD] text-[11px] text-black">
              PARA EMPRENDEDORES Y NEGOCIOS
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-black tracking-[-0.03em] leading-[1.1]">
              Agilidad, privacidad y presentación ejecutiva en un solo lugar
            </h2>
            <p className="text-base text-[#555555] leading-relaxed">
              En <strong className="text-black">BZart Web</strong> creamos herramientas prácticas
              para que dediques menos tiempo a formatear documentos y más tiempo a cerrar ventas con
              una imagen impecable.
            </p>
            <p className="text-sm text-[#555555] leading-relaxed">
              Trabaja al instante sin trámites complicados, personaliza cada detalle con los colores
              de tu logotipo y, cuando quieras llevar tu catálogo e historial contigo, inicia sesión
              en tu cuenta gratuita para consultarlos desde cualquier dispositivo.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: Lock,
                bg: '#DCEEB1',
                title: 'Uso inmediato',
                desc: 'Empieza a cotizar al instante, sin bloqueos ni marcas de agua.',
              },
              {
                icon: Cloud,
                bg: '#C5B0F4',
                title: 'Acceso multi-equipo',
                desc: 'Inicia sesión cuando quieras para consultar tus documentos donde estés.',
              },
              {
                icon: Palette,
                bg: '#F4ECD6',
                title: 'Identidad de marca',
                desc: 'Extrae la paleta de tu logo y adapta la cabecera automáticamente.',
              },
              {
                icon: FileSpreadsheet,
                bg: '#C8E6CD',
                title: 'PDF, Word y Excel',
                desc: 'Descarga en formatos listos para enviar o seguir editando.',
              },
            ].map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.title}
                  className="p-5 rounded-2xl border border-[#E6E6E6] bg-[#F7F7F5] space-y-3"
                >
                  <div
                    className="w-10 h-10 rounded-xl text-black flex items-center justify-center"
                    style={{ backgroundColor: card.bg }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading text-sm font-bold text-black">{card.title}</h3>
                  <p className="text-xs text-[#555555] leading-relaxed">{card.desc}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Preguntas Frecuentes (Acordeón hairline minimalista Figma) */}
        <div>
          <div className="max-w-2xl">
            <span className="font-mono-eyebrow text-[11px] text-[#555555]">
              PREGUNTAS FRECUENTES
            </span>
            <h2 className="font-heading mt-2 text-3xl font-bold text-black tracking-[-0.03em]">
              Dudas comunes sobre BZart Web — Cotiza
            </h2>
          </div>

          <div className="mt-7 divide-y divide-[#E6E6E6] border-t border-b border-[#E6E6E6]">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={idx} className="bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left hover:opacity-80 transition"
                  >
                    <span className="font-heading text-base font-semibold text-black">
                      {faq.q}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-full border border-[#E6E6E6] flex items-center justify-center shrink-0 transition-all ${
                        isOpen ? 'bg-black border-black text-white rotate-180' : 'text-black'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-10 text-sm text-[#555555] leading-relaxed">{faq.a}</div>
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
