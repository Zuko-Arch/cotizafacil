import React from 'react'
import { CheckCircle2, HeartHandshake, ShieldCheck, Zap } from 'lucide-react'
import LegalLayout from '../components/LegalLayout'
import { SITE_CONFIG } from '../utils/siteConfig'

export default function AboutPage() {
  return (
    <LegalLayout
      title={`Acerca de ${SITE_CONFIG.appName}`}
      subtitle="Nuestra misión: herramientas profesionales, privadas y 100% gratuitas para emprendedores."
    >
      <section className="space-y-3">
        <p>
          <strong>{SITE_CONFIG.appName}</strong> nació con una idea clara: ningún freelancer,
          técnico independiente o pequeño negocio debería pagar suscripciones costosas ni soportar
          marcas de agua invasivas solo por enviar una cotización profesional y bien presentada a un
          cliente.
        </p>
        <p>
          Muchas herramientas en línea limitan la cantidad de documentos gratuitos al mes, exigen
          crear cuentas o bloquean formatos editables como Word y Excel detrás de muros de pago.
          Nosotros construimos una alternativa moderna que corre directamente en tu navegador, con
          costo de servidor mínimo y sostenida únicamente con anuncios respetuosos que jamás
          interfieren con tu trabajo.
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        {[
          {
            icon: Zap,
            title: 'Rápido y sin registro',
            desc: 'Abre la página, sube tu logo y exporta tu cotización en menos de dos minutos.',
          },
          {
            icon: ShieldCheck,
            title: 'Privacidad por diseño',
            desc: 'Tus clientes, tarifas y márgenes jamás se envían a bases de datos de terceros.',
          },
          {
            icon: HeartHandshake,
            title: 'Gratis e ilimitado',
            desc: 'PDF sin marcas de agua, Word editable y Excel con fórmulas reales sin topes.',
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.title}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-600/10 text-blue-700 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          )
        })}
      </div>

      <section className="space-y-2 pt-2">
        <h2 className="text-lg font-bold text-slate-900">¿Por qué elegimos el enfoque Local-First?</h2>
        <ul className="space-y-2 text-slate-600">
          {[
            'Funciona con velocidad instantánea al editar y previsualizar en tiempo real.',
            'Protege tus secretos comerciales porque ningún tercero analiza tus precios ni clientes.',
            'Te permite llevar tu historial completo a cualquier equipo con un respaldo portátil .json.',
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
