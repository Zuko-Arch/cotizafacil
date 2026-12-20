import React, { useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  HardDrive,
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
    text: 'Arrastra tu logo en PNG, JPG, WEBP o SVG. Nuestra herramienta analiza los píxeles en tu navegador, detecta tu color primario y secundario, y ajusta el contraste del texto automáticamente para una legibilidad perfecta.',
  },
  {
    number: '02',
    title: 'Completa tus datos y los de tu cliente',
    text: 'Ingresa tu información fiscal (NIT, DUI, RFC, RUC, RUT o CIF), título del proyecto, folio correlativo y vigencia. Tus datos de emisor quedan guardados localmente para no volver a escribirlos.',
  },
  {
    number: '03',
    title: 'Detalla productos, servicios y extras opcionales',
    text: 'Agrega cantidades, precios, descuentos por renglón, fotos miniatura y marca servicios adicionales como "Opcional" para ofrecer upsells claros sin inflar el monto total de tu presupuesto.',
  },
  {
    number: '04',
    title: 'Exporta en PDF, Word o Excel y envía por WhatsApp',
    text: 'Descarga un PDF limpio sin marcas de agua, un documento Word (.docx) editable o una hoja de cálculo Excel (.xlsx) con fórmulas reales. Además, copia el resumen comercial listo para pegar en WhatsApp.',
  },
]

const FAQS = [
  {
    q: '¿BZart Web — Cotiza es realmente gratis e ilimitado?',
    a: 'Sí. Puedes generar y descargar todas las cotizaciones, presupuestos, facturas proforma y recibos que necesites sin marcas de agua, sin límites mensuales y sin crear una cuenta. El proyecto se financia con espacios publicitarios discretos fuera del área de edición y nunca aparecen en tus documentos.',
  },
  {
    q: '¿Dónde se guardan mis datos, mi logo y la información de mis clientes?',
    a: 'Todo se procesa y almacena al 100% dentro de tu propio navegador mediante localStorage e IndexedDB (arquitectura Local-First). Ningún archivo, precio, cliente o firma se sube a servidores de terceros.',
  },
  {
    q: '¿Los archivos de Word (.docx) y Excel (.xlsx) son editables de verdad?',
    a: 'Totalmente. El archivo Word (.docx) conserva tu logotipo, firma digital, colores de marca y tablas nativas editables. El archivo Excel (.xlsx) incluye fórmulas reales (=D*E*(1-F) y =SUM(...)) excluyendo automáticamente los conceptos opcionales para que puedas seguir trabajando tus números sin errores.',
  },
  {
    q: '¿Qué pasa si cambio de computadora o borro los datos del navegador?',
    a: 'Desde el botón "Historial / Respaldo" en la barra superior puedes exportar un archivo .json portátil con tu perfil, logotipo, firma, catálogo de servicios frecuentes y todo tu historial. Puedes importarlo en cualquier otro dispositivo en segundos.',
  },
  {
    q: '¿Funciona con impuestos y monedas de Latinoamérica y España?',
    a: 'Sí. Incluye 20 divisas (USD, EUR, MXN, COP, ARS, CLP, PEN, GTQ, SVC, HNL, NIO, CRC, PAB, DOP, BOB, PYG, UYU, VES, BRL y GBP), etiqueta fiscal editable (NIT, DUI, RFC, RUC, RUT, CUIT, CIF) y cálculo de impuestos global, por renglón o exento.',
  },
  {
    q: '¿Cuál es la diferencia entre descargar PDF directo e Imprimir / Guardar PDF?',
    a: 'La descarga directa genera automáticamente el archivo .pdf listo para enviar. Si necesitas nitidez vectorial perfecta en documentos muy largos con muchas páginas, también puedes usar el botón "Imprimir" y elegir "Guardar como PDF" en tu navegador; nuestra hoja de estilos @media print oculta automáticamente menús y anuncios.',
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
              Una cotización clara, ordenada y alineada con tu identidad visual transmite confianza
              inmediata y acelera la aprobación del cliente. Sigue estos cuatro pasos para preparar
              propuestas comerciales que cierran más ventas:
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
                <h3 className="font-heading mt-3 text-base font-bold text-[#27272A]">{step.title}</h3>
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
                'Folio único y fecha de vigencia (evita disputas por cambios de precio).',
                'Desglose transparente por unidad, cantidad, precio y descuento.',
                'Separación de impuestos locales (IVA, IGV, ITBIS) o exención.',
                'Opciones extra separadas del total para aumentar tu ticket promedio.',
                'Condiciones de anticipo, tiempo de entrega y datos bancarios claros.',
                'Bloque de firma digital y espacio de aceptación formal del cliente.',
              ].map((tip, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#F7B718] shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Espacio publicitario intermedio discreto entre bloques editoriales */}
        <AdSlot slotId={SITE_CONFIG.adsense.slots.betweenEditorial} format="inArticle" />

        {/* Privacidad Local-First */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wide">
              <ShieldCheck className="w-3.5 h-3.5" /> Arquitectura 100% Local-First
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Por qué tus datos están 100% seguros (procesamiento local sin servidores)
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              A diferencia de plataformas SaaS tradicionales que te obligan a crear cuentas y
              almacenan tus precios, clientes y márgenes en bases de datos en la nube,{' '}
              <strong>CotizaFácil ejecuta toda la lógica directamente en tu navegador</strong>.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              La extracción de colores desde tu logotipo, la generación del PDF, el ensamblado de
              documentos Word (<code>.docx</code>) y el cálculo de hojas Excel (<code>.xlsx</code>)
              ocurren localmente en la memoria de tu dispositivo. Tus documentos nunca viajan por
              internet hacia un servidor nuestro.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {[
              {
                icon: Lock,
                title: 'Cero registro',
                desc: 'Empieza a cotizar al instante sin contraseñas ni spam.',
              },
              {
                icon: HardDrive,
                title: 'IndexedDB local',
                desc: 'Historial ilimitado y respaldo portátil en archivo .json.',
              },
              {
                icon: Palette,
                title: 'Marca automática',
                desc: 'Detecta colores del logo con contraste accesible WCAG.',
              },
              {
                icon: FileSpreadsheet,
                title: 'PDF, Word y Excel',
                desc: 'Exportación real con fórmulas y cero marcas de agua.',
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
