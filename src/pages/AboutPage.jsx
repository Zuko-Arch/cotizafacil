import React from 'react'
import { CheckCircle2, HeartHandshake, ShieldCheck, Zap } from 'lucide-react'
import LegalLayout from '../components/LegalLayout'
import { SITE_CONFIG } from '../utils/siteConfig'

export default function AboutPage() {
  return (
    <LegalLayout
      title={`Acerca de ${SITE_CONFIG.brandName}`}
      subtitle={`${SITE_CONFIG.brandSlogan} — Herramientas digitales gratuitas para emprendedores.`}
    >
      <section className="space-y-3">
        <p>
          <strong>{SITE_CONFIG.brandName}</strong> nace con la misión de impulsar a emprendedores,
          freelancers y negocios mediante herramientas digitales gratuitas, intuitivas y con acabado
          profesional, comenzando con <strong>{SITE_CONFIG.appName}</strong>.
        </p>
        <p>
          Sabemos que muchas plataformas limitan la cantidad de cotizaciones mensuales, agregan
          marcas de agua o restringen la descarga en formatos editables como Word y Excel a planes de
          pago. Nuestro objetivo es ofrecerte una experiencia completa, ágil y sin barreras para que
          presentes propuestas comerciales a la altura de tu marca.
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        {[
          {
            icon: Zap,
            bg: '#DCEEB1',
            title: 'Rápido y práctico',
            desc: 'Sube tu logotipo, completa tus conceptos y descarga tu documento en minutos.',
          },
          {
            icon: ShieldCheck,
            bg: '#C5B0F4',
            title: 'Privacidad comercial',
            desc: 'Tus tarifas, clientes y propuestas permanecen bajo tu control en todo momento.',
          },
          {
            icon: HeartHandshake,
            bg: '#F4ECD6',
            title: 'Gratis e ilimitado',
            desc: 'PDF sin marcas de agua, Word editable y Excel con fórmulas sin límites mensuales.',
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.title}
              className="p-5 rounded-2xl text-black space-y-2.5"
              style={{ backgroundColor: item.bg }}
            >
              <div className="w-9 h-9 rounded-xl bg-white/80 text-black flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-heading text-sm font-bold text-black">{item.title}</h3>
              <p className="text-xs text-black/80 leading-relaxed">{item.desc}</p>
            </div>
          )
        })}
      </div>

      <section className="space-y-2 pt-2">
        <h2 className="text-lg font-bold text-slate-900">¿Qué puedes hacer con BZart Web — Cotiza?</h2>
        <ul className="space-y-2 text-slate-600">
          {[
            'Personalizar automáticamente los colores de tu documento a partir de tu logotipo.',
            'Alternar en un clic entre Cotización, Presupuesto, Factura Proforma y Recibo.',
            'Iniciar sesión gratis cuando quieras para acceder a tu historial desde cualquier dispositivo.',
          ].map((point, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>
    </LegalLayout>
  )
}
