/**
 * Configuración central del sitio y monetización (Google AdSense).
 * Edita únicamente este archivo cuando compres tu dominio y te aprueben AdSense.
 */
export const SITE_CONFIG = {
  appName: 'CotizaFácil',
  tagline: 'Generador gratuito e ilimitado de cotizaciones profesionales',
  domain: 'https://tu-dominio.com',
  contactEmail: 'hola@tu-dominio.com',
  lastLegalUpdate: 'Diciembre 2026',

  adsense: {
    // Cambia `enabled` a `true` y coloca tu ID real (ca-pub-XXXXXXXXXXXXXXXX) cuando AdSense apruebe tu sitio
    enabled: false,
    clientId: 'ca-pub-XXXXXXXXXXXXXXXX',
    slots: {
      belowTool: '1000000001',
      betweenEditorial: '1000000002',
      footerBanner: '1000000003',
      downloadModal: '1000000004',
    },
  },
}
