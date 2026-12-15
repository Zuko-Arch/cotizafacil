import React from 'react'
import LegalLayout from '../components/LegalLayout'
import { SITE_CONFIG } from '../utils/siteConfig'

export default function TermsPage() {
  return (
    <LegalLayout
      title="Términos y Condiciones de Uso"
      subtitle={`Última actualización: ${SITE_CONFIG.lastLegalUpdate} · ${SITE_CONFIG.appName}`}
    >
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">1. Aceptación de los términos</h2>
        <p>
          Al acceder y utilizar <strong>{SITE_CONFIG.appName}</strong>, aceptas estos Términos y
          Condiciones de uso. Si no estás de acuerdo con alguna de las disposiciones, te pedimos no
          utilizar la plataforma.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">2. Naturaleza de la herramienta</h2>
        <p>
          {SITE_CONFIG.appName} es una herramienta web gratuita para diseñar y exportar documentos
          comerciales de carácter informativo (cotizaciones, presupuestos, facturas proforma y
          recibos). <strong>No sustituye</strong> a un sistema oficial de facturación electrónica
          certificado por la autoridad tributaria de tu país ni constituye asesoría legal o contable.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">3. Responsabilidad sobre los datos y respaldos</h2>
        <p>
          El usuario es el único responsable de verificar la exactitud de los cálculos, tasas de
          impuestos, montos, datos fiscales y términos comerciales incluidos en los documentos
          exportados antes de enviarlos a sus clientes.
        </p>
        <p>
          Al tratarse de una aplicación 100% local (Local-First), la limpieza de cookies/datos del
          navegador o el uso de ventanas privadas puede eliminar tu historial local. Te recomendamos
          descargar periódicamente tu archivo de <strong>Respaldo JSON</strong> para conservar tus
          registros a salvo.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">4. Propiedad intelectual</h2>
        <p>
          Todos los documentos que generes, así como los logotipos, marcas y textos que cargues, son
          de tu exclusiva propiedad. El código fuente, diseño visual y marca de{' '}
          {SITE_CONFIG.appName} pertenecen a sus respectivos autores.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">5. Disponibilidad y modificaciones</h2>
        <p>
          La herramienta se proporciona "tal cual" y "según disponibilidad", sin garantías explícitas
          o implícitas. Podemos actualizar funcionalidades o estos términos en cualquier momento
          para mejorar el servicio.
        </p>
      </section>
    </LegalLayout>
  )
}
