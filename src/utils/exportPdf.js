import { PAPER_SIZES } from './constants'

function sanitizeFilename(name) {
  return (name || 'cotizacion')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64)
}

export function buildExportBaseName(quote) {
  const folio = sanitizeFilename(quote?.folio || 'COT-001')
  const client = sanitizeFilename(quote?.client?.name || '')
  return client ? `${folio}_${client}` : folio
}

/**
 * Genera y descarga un PDF real sin marcas de agua directamente desde el navegador.
 * Clona el nodo de vista previa en un contenedor limpio a escala 1:1 para evitar
 * distorsiones por el zoom del panel derecho o vistas móviles.
 */
export async function exportQuoteToPdf(element, quote, profile) {
  if (!element) {
    throw new Error('No se encontró el documento para exportar a PDF.')
  }

  const html2pdfModule = await import('html2pdf.js')
  const html2pdf = html2pdfModule.default || html2pdfModule

  const paperKey = profile?.design?.paperSize === 'a4' ? 'a4' : 'letter'
  const paper = PAPER_SIZES[paperKey]
  const paperBg = profile?.design?.surfaceMode === 'dark' ? '#18181B' : '#ffffff'
  const filename = `${buildExportBaseName(quote)}.pdf`

  // Clon limpio fuera de pantalla a escala 100%
  const wrapper = document.createElement('div')
  wrapper.style.position = 'fixed'
  wrapper.style.left = '-10000px'
  wrapper.style.top = '0'
  wrapper.style.width = `${paper.widthPx}px`
  wrapper.style.background = paperBg
  wrapper.style.zIndex = '-1'

  const clone = element.cloneNode(true)
  clone.style.transform = 'none'
  clone.style.width = `${paper.widthPx}px`
  clone.style.maxWidth = `${paper.widthPx}px`
  clone.style.margin = '0'
  clone.style.boxShadow = 'none'
  clone.style.borderRadius = '0'
  wrapper.appendChild(clone)
  document.body.appendChild(wrapper)

  try {
    const options = {
      margin: [0, 0, 0, 0],
      filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: paperBg,
        windowWidth: paper.widthPx,
      },
      jsPDF: {
        unit: 'mm',
        format: paper.jsPdfFormat,
        orientation: 'portrait',
        compress: true,
      },
      pagebreak: {
        mode: ['css', 'legacy'],
        avoid: ['.pdf-avoid-break', 'tr'],
      },
    }

    await html2pdf().set(options).from(clone).save()
    return filename
  } finally {
    document.body.removeChild(wrapper)
  }
}
