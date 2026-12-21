import React from 'react'
import { Link } from 'react-router-dom'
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
          1. Protección y manejo de tu información comercial
        </h2>
        <p>
          En <strong>{SITE_CONFIG.appName}</strong> respetamos la confidencialidad de tu empresa y
          de tus clientes. Cuando utilizas el generador sin iniciar sesión, toda la información que
          escribes —datos de tu empresa, logotipos, firmas, clientes, conceptos y precios— permanece
          guardada únicamente en tu propio navegador.
        </p>
        <p>
          Si decides crear una cuenta o iniciar sesión de forma voluntaria, tus perfiles, catálogo
          de servicios e historial de documentos se almacenan de manera privada y protegida bajo tu
          cuenta personal únicamente para que puedas consultarlos y sincronizarlos desde tus
          propios dispositivos. No vendemos ni compartimos tus cotizaciones o listas de clientes con
          terceros.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">
          2. Publicidad y Cookies de Terceros (Google AdSense)
        </h2>
        <p>
          Para ofrecer esta herramienta de forma <strong>gratuita e ilimitada</strong>, podemos
          mostrar espacios publicitarios gestionados por redes de anuncios de terceros, incluyendo{' '}
          <strong>Google AdSense</strong>.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
          <li>
            Proveedores externos, incluido Google, utilizan cookies para mostrar anuncios relevantes
            basados en visitas previas del usuario a este u otros sitios web.
          </li>
          <li>
            Puedes desactivar la personalización de anuncios en cualquier momento desde la página de{' '}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-black font-semibold underline underline-offset-2 hover:text-[#FF3D8B]"
            >
              Configuración de anuncios de Google
            </a>{' '}
            o en{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-black font-semibold underline underline-offset-2 hover:text-[#FF3D8B]"
            >
              www.aboutads.info
            </a>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">3. Control sobre tus documentos</h2>
        <p>Tienes control total sobre tu información en todo momento:</p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
          <li>
            Puedes descargar una copia de seguridad de tus documentos y servicios desde la sección{' '}
            <em>Historial</em>.
          </li>
          <li>
            Puedes editar o eliminar cotizaciones, clientes y servicios guardados cuando lo desees.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">4. Contacto</h2>
        <p>
          Si tienes preguntas relacionadas con esta Política de Privacidad o el uso de cookies en{' '}
          {SITE_CONFIG.appName}, puedes comunicarte con nosotros a través de nuestra página de{' '}
          <Link to="/contacto" className="text-[#73020C] font-semibold hover:underline">
            Contacto
          </Link>
          .
        </p>
      </section>
    </LegalLayout>
  )
}
