export const DOCUMENT_TYPES = [
  { id: 'COTIZACIÓN', label: 'Cotización', prefix: 'COT', subtitle: 'Propuesta comercial de productos y servicios' },
  { id: 'PRESUPUESTO', label: 'Presupuesto', prefix: 'PRE', subtitle: 'Estimación detallada de costos del proyecto' },
  { id: 'FACTURA PROFORMA', label: 'Factura Proforma', prefix: 'PRO', subtitle: 'Documento informativo previo a facturación final' },
  { id: 'RECIBO', label: 'Recibo', prefix: 'REC', subtitle: 'Comprobante de pago recibido' },
]

export const TEMPLATES = [
  {
    id: 'classic',
    name: 'Ejecutiva Clásica',
    description: 'Encabezado sobrio con acento superior y tabla estructurada.',
  },
  {
    id: 'modern',
    name: 'Moderna con Banda',
    description: 'Cabecera de color corporativo con contraste automático.',
  },
  {
    id: 'minimal',
    name: 'Minimalista',
    description: 'Amplio aire visual, líneas finas y foco tipográfico.',
  },
  {
    id: 'technical',
    name: 'Técnica con Cuadrícula',
    description: 'Matriz de datos y celdas enmarcadas ideal para ingeniería y B2B.',
  },
]

export const FONT_OPTIONS = [
  { id: 'sans', label: 'Sans (Moderna)', className: 'font-doc-sans' },
  { id: 'serif', label: 'Serif (Editorial)', className: 'font-doc-serif' },
  { id: 'mono', label: 'Mono (Técnica)', className: 'font-doc-mono' },
]

export const PAPER_SIZES = {
  letter: {
    id: 'letter',
    label: 'Carta (US Letter)',
    widthMm: 215.9,
    heightMm: 279.4,
    widthPx: 816,
    minHeightPx: 1056,
    jsPdfFormat: 'letter',
  },
  a4: {
    id: 'a4',
    label: 'A4 (Internacional)',
    widthMm: 210,
    heightMm: 297,
    widthPx: 794,
    minHeightPx: 1123,
    jsPdfFormat: 'a4',
  },
}

export const COLOR_PALETTES = [
  { id: 'bzart-official', name: 'BZart Oficial', primary: '#27272A', secondary: '#73020C' },
  { id: 'bzart-wine', name: 'Vino & Dorado', primary: '#73020C', secondary: '#F7B718' },
  { id: 'bzart-navy', name: 'Azul Profundo', primary: '#103B58', secondary: '#73020C' },
  { id: 'emerald', name: 'Esmeralda', primary: '#047857', secondary: '#10B981' },
  { id: 'indigo-tech', name: 'Índigo Tech', primary: '#4338CA', secondary: '#7C3AED' },
  { id: 'slate-minimal', name: 'Grafito Acero', primary: '#27272A', secondary: '#5E6064' },
]

export const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'Dólar estadounidense (USD)', locale: 'en-US', defaultTaxName: 'IVA', defaultTaxRate: 13, defaultTaxIdLabel: 'NIT / Tax ID' },
  { code: 'EUR', symbol: '€', name: 'Euro (EUR)', locale: 'es-ES', defaultTaxName: 'IVA', defaultTaxRate: 21, defaultTaxIdLabel: 'CIF / NIF' },
  { code: 'MXN', symbol: '$', name: 'Peso mexicano (MXN)', locale: 'es-MX', defaultTaxName: 'IVA', defaultTaxRate: 16, defaultTaxIdLabel: 'RFC' },
  { code: 'COP', symbol: '$', name: 'Peso colombiano (COP)', locale: 'es-CO', defaultTaxName: 'IVA', defaultTaxRate: 19, defaultTaxIdLabel: 'NIT' },
  { code: 'ARS', symbol: '$', name: 'Peso argentino (ARS)', locale: 'es-AR', defaultTaxName: 'IVA', defaultTaxRate: 21, defaultTaxIdLabel: 'CUIT' },
  { code: 'CLP', symbol: '$', name: 'Peso chileno (CLP)', locale: 'es-CL', defaultTaxName: 'IVA', defaultTaxRate: 19, defaultTaxIdLabel: 'RUT' },
  { code: 'PEN', symbol: 'S/', name: 'Sol peruano (PEN)', locale: 'es-PE', defaultTaxName: 'IGV', defaultTaxRate: 18, defaultTaxIdLabel: 'RUC' },
  { code: 'GTQ', symbol: 'Q', name: 'Quetzal guatemalteco (GTQ)', locale: 'es-GT', defaultTaxName: 'IVA', defaultTaxRate: 12, defaultTaxIdLabel: 'NIT' },
  { code: 'SVC', symbol: '₡', name: 'Colón salvadoreño (SVC)', locale: 'es-SV', defaultTaxName: 'IVA', defaultTaxRate: 13, defaultTaxIdLabel: 'NIT / DUI' },
  { code: 'HNL', symbol: 'L', name: 'Lempira hondureño (HNL)', locale: 'es-HN', defaultTaxName: 'ISV', defaultTaxRate: 15, defaultTaxIdLabel: 'RTN' },
  { code: 'NIO', symbol: 'C$', name: 'Córdoba nicaragüense (NIO)', locale: 'es-NI', defaultTaxName: 'IVA', defaultTaxRate: 15, defaultTaxIdLabel: 'RUC' },
  { code: 'CRC', symbol: '₡', name: 'Colón costarricense (CRC)', locale: 'es-CR', defaultTaxName: 'IVA', defaultTaxRate: 13, defaultTaxIdLabel: 'Cédula Jurídica' },
  { code: 'PAB', symbol: 'B/.', name: 'Balboa panameño (PAB)', locale: 'es-PA', defaultTaxName: 'ITBMS', defaultTaxRate: 7, defaultTaxIdLabel: 'RUC' },
  { code: 'DOP', symbol: 'RD$', name: 'Peso dominicano (DOP)', locale: 'es-DO', defaultTaxName: 'ITBIS', defaultTaxRate: 18, defaultTaxIdLabel: 'RNC' },
  { code: 'BOB', symbol: 'Bs.', name: 'Boliviano (BOB)', locale: 'es-BO', defaultTaxName: 'IVA', defaultTaxRate: 13, defaultTaxIdLabel: 'NIT' },
  { code: 'PYG', symbol: '₲', name: 'Guaraní paraguayo (PYG)', locale: 'es-PY', defaultTaxName: 'IVA', defaultTaxRate: 10, defaultTaxIdLabel: 'RUC' },
  { code: 'UYU', symbol: '$U', name: 'Peso uruguayo (UYU)', locale: 'es-UY', defaultTaxName: 'IVA', defaultTaxRate: 22, defaultTaxIdLabel: 'RUT' },
  { code: 'VES', symbol: 'Bs.', name: 'Bolívar venezolano (VES)', locale: 'es-VE', defaultTaxName: 'IVA', defaultTaxRate: 16, defaultTaxIdLabel: 'RIF' },
  { code: 'BRL', symbol: 'R$', name: 'Real brasileño (BRL)', locale: 'pt-BR', defaultTaxName: 'ISS', defaultTaxRate: 5, defaultTaxIdLabel: 'CNPJ / CPF' },
  { code: 'GBP', symbol: '£', name: 'Libra esterlina (GBP)', locale: 'en-GB', defaultTaxName: 'VAT', defaultTaxRate: 20, defaultTaxIdLabel: 'VAT Number' },
]

export const QUOTE_STATUSES = [
  { id: 'borrador', label: 'Borrador', color: 'bg-slate-100 text-slate-700' },
  { id: 'enviada', label: 'Enviada', color: 'bg-blue-100 text-blue-700' },
  { id: 'aprobada', label: 'Aprobada', color: 'bg-emerald-100 text-emerald-700' },
  { id: 'rechazada', label: 'Rechazada', color: 'bg-rose-100 text-rose-700' },
]

export const UNIT_SUGGESTIONS = ['Unidad', 'Horas', 'Servicios', 'm²', 'Días', 'Paquete', 'SKU', 'Meses']

export function formatTodayISO() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function createItem(overrides = {}) {
  return {
    id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    description: '',
    details: '',
    unit: 'Unidad',
    quantity: 1,
    unitPrice: 0,
    discountPercent: 0,
    taxRate: 13,
    isOptional: false,
    thumbnail: '',
    ...overrides,
  }
}

export const DEFAULT_BRAND_PROFILE = {
  business: {
    name: '',
    taxIdLabel: 'ID Fiscal',
    taxId: '',
    email: '',
    phone: '',
    website: '',
    address: '',
  },
  design: {
    template: 'modern',
    font: 'sans',
    paperSize: 'letter',
    currency: 'USD',
    showDecimals: true,
    primaryColor: '#27272A',
    secondaryColor: '#73020C',
    logoBgColor: '#FFFFFF',
    logoTone: 'none',
    logoExtractedPalette: [],
    logoExtractedPrimary: null,
    logoExtractedSecondary: null,
    logoExtractedBg: null,
    logoRecommendation: '',
    logoDataUrl: '',
    signatureDataUrl: '',
    signatureName: '',
    signatureRole: '',
  },
  bankInfo: '',
  paymentTerms: '',
  deliveryTime: '',
  notes: '',
}

export function createSampleQuote(profile = DEFAULT_BRAND_PROFILE, folioNumber = 1) {
  return createBlankQuote(profile, folioNumber, 'COTIZACIÓN')
}

export function createBlankQuote(profile = DEFAULT_BRAND_PROFILE, folioNumber = 1, documentType = 'COTIZACIÓN') {
  const docMeta = DOCUMENT_TYPES.find((d) => d.id === documentType) || DOCUMENT_TYPES[0]
  const padded = String(folioNumber).padStart(3, '0')
  return {
    id: `quote_${Date.now()}`,
    documentType: docMeta.id,
    status: 'borrador',
    folio: `${docMeta.prefix}-${padded}`,
    date: formatTodayISO(),
    validityDays: 15,
    projectTitle: '',
    unitColumnLabel: 'Unidad',
    client: {
      name: '',
      contactPerson: '',
      taxId: '',
      email: '',
      phone: '',
      address: '',
    },
    items: [
      createItem({
        description: '',
        details: '',
        unit: 'Unidad',
        quantity: 1,
        unitPrice: 0,
        discountPercent: 0,
        taxRate: 13,
        isOptional: false,
      }),
    ],
    taxMode: 'global',
    globalTaxName: 'IVA',
    globalTaxRate: 13,
    globalDiscountType: 'percent',
    globalDiscountValue: 0,
    shippingAmount: 0,
    paymentTerms: profile.paymentTerms || '',
    deliveryTime: profile.deliveryTime || '',
    bankInfo: profile.bankInfo || '',
    notes: profile.notes || '',
    toggles: {
      showGlobalDiscount: false,
      showShipping: false,
      showPaymentTerms: true,
      showDeliveryTime: true,
      showBankInfo: true,
      showNotes: true,
      showSignature: true,
    },
    updatedAt: new Date().toISOString(),
  }
}

export const DEFAULT_SERVICES_CATALOG = []
