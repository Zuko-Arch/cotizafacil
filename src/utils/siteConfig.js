/**
 * Configuración central del sitio, identidad BZart Web y monetización (Google AdSense).
 * Edita únicamente este archivo cuando compres tu dominio y te aprueben AdSense.
 */
export const SITE_CONFIG = {
  brandName: 'BZart Web',
  brandSlogan: 'Tu visión, nuestro arte digital',
  toolName: 'Cotiza',
  appName: 'BZart Web — Cotiza',
  tagline: 'Herramienta gratuita de cotizaciones para emprendedores',
  domain: 'https://tu-dominio.com',
  contactEmail: 'hola@tu-dominio.com',
  lastLegalUpdate: 'Diciembre 2026',

  brandColors: {
    charcoal: '#27272A',
    wine: '#73020C',
    navy: '#103B58',
    steel: '#5E6064',
    rosewood: '#603535',
    gold: '#F7B718',
  },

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
