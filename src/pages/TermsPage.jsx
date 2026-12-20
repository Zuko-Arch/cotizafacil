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
          Condiciones de uso. Si no estás de acuerdo con alguna de las disposiciones aquí descritas,
          te pedimos abstenerte de utilizar la plataforma.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">2. Naturaleza del servicio</h2>
        <p>
          {SITE_CONFIG.appName} es una herramienta digital gratuita para diseñar y descargar
          documentos comerciales informativos (cotizaciones, presupuestos, facturas proforma y
          recibos). <strong>No sustituye</strong> a un sistema de facturación electrónica oficial
          autorizado por la administración tributaria de tu país ni constituye asesoría fiscal o
          contable.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">
          3. Exactitud de la información y copias de seguridad
        </h2>
        <p>
          El usuario es responsable de revisar los montos, impuestos aplicables, datos de su empresa
          y condiciones comerciales antes de entregar cualquier documento a sus clientes.
        </p>
        <p>
          Si utilizas la plataforma sin iniciar sesión, recuerda que borrar los datos de navegación
          o usar ventanas de incógnito puede limpiar el historial guardado en ese navegador. Para
          conservar tus documentos a largo plazo, te recomendamos iniciar sesión en tu cuenta
          gratuita o descargar periódicamente una copia de seguridad desde la sección{' '}
          <strong>Historial</strong>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">4. Propiedad intelectual</h2>
        <p>
          Todos los documentos que generes, así como los logotipos, firmas y contenidos que subas,
          pertenecen exclusivamente a ti o a tu empresa. El diseño, software e identidad visual de{' '}
          {SITE_CONFIG.brandName} son propiedad de sus titulares.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">5. Disponibilidad y actualizaciones</h2>
        <p>
          El servicio se ofrece de forma gratuita y puede recibir mejoras, nuevas funciones o
          actualizaciones en estos términos en cualquier momento con el fin de brindar una mejor
          experiencia a nuestros usuarios.
        </p>
      </section>
    </LegalLayout>
  )
}
