import React from 'react'
import LegalLayout from '../components/LegalLayout'
import { SITE_CONFIG } from '../utils/siteConfig'

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Política de Privacidad y Cookies"
      subtitle={`Última actualización: ${SITE_CONFIG.lastLegalUpdate} · ${SITE_CONFIG.appName}`}
    >
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">
          1. Procesamiento 100% local en tu navegador (Local-First)
        </h2>
        <p>
          En <strong>{SITE_CONFIG.appName}</strong> respetamos profundamente la confidencialidad de
          tu negocio. Nuestra herramienta está diseñada con arquitectura <strong>Client-Side</strong>:
          toda la información que introduces —incluyendo datos fiscales, logotipos, firmas digitales,
          listas de clientes, precios, descripciones e historial de cotizaciones— se procesa y guarda
          exclusivamente en tu propio navegador mediante <code>localStorage</code> e{' '}
          <code>IndexedDB</code>.
        </p>
        <p>
          <strong>No enviamos, almacenamos ni tenemos acceso</strong> a los documentos que generas
          (PDF, Word o Excel) ni a tus respaldos JSON en ningún servidor propio.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">
          2. Publicidad y Cookies de Terceros (Google AdSense)
        </h2>
        <p>
          Para ofrecer esta aplicación de forma <strong>100% gratuita e ilimitada</strong>, podemos
          mostrar anuncios proporcionados por redes publicitarias de terceros, incluyendo{' '}
          <strong>Google AdSense</strong>.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
          <li>
            Proveedores externos, incluido Google, utilizan cookies para mostrar anuncios basados en
            visitas anteriores de un usuario a este sitio web o a otros sitios de internet.
          </li>
          <li>
            El uso de cookies de publicidad permite a Google y a sus socios mostrar anuncios más
            relevantes según las preferencias de navegación.
          </li>
          <li>
            Puedes inhabilitar la publicidad personalizada en cualquier momento visitando la página
            de{' '}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#73020C] font-semibold hover:underline"
            >
              Configuración de anuncios de Google
            </a>{' '}
            o mediante{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#73020C] font-semibold hover:underline"
            >
              www.aboutads.info
            </a>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">3. Control sobre tus datos locales</h2>
        <p>
          Dado que toda tu información comercial reside únicamente en tu dispositivo, tienes control
          absoluto sobre ella en cualquier momento:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
          <li>
            Puedes exportar una copia completa en formato <code>.json</code> desde el apartado{' '}
            <em>Historial / Respaldo</em>.
          </li>
          <li>
            Puedes eliminar cotizaciones individuales desde el historial o borrar todos los datos
            limpiando el almacenamiento local / caché de tu navegador.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">4. Contacto sobre privacidad</h2>
        <p>
          Si tienes preguntas sobre esta Política de Privacidad o sobre el uso de cookies en{' '}
          {SITE_CONFIG.appName}, escríbenos a{' '}
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="text-[#73020C] font-semibold hover:underline"
          >
            {SITE_CONFIG.contactEmail}
          </a>
          .
        </p>
      </section>
    </LegalLayout>
  )
}
