import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx'
import { saveAs } from 'file-saver'
import {
  addDaysToDate,
  calculateQuoteTotals,
  formatMoney,
  formatReadableDate,
} from './calculations'
import { getContrastText, rasterizeDataUrlToPng } from './colorExtractor'
import { buildExportBaseName } from './exportPdf'

function cleanHex(hex, fallback = '1D4ED8') {
  if (!hex || typeof hex !== 'string') return fallback
  const stripped = hex.replace('#', '').trim().toUpperCase()
  return /^[0-9A-F]{6}$/.test(stripped) ? stripped : fallback
}

function dataUrlToUint8Array(dataUrl) {
  const base64 = dataUrl.split(',')[1] || ''
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
}

const LIGHT_CELL_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
}

export async function exportQuoteToDocx(quote, profile) {
  const totals = calculateQuoteTotals(quote)
  const business = profile?.business || {}
  const design = profile?.design || {}
  const currency = design.currency || 'USD'
  const showDecimals = design.showDecimals !== false
  const fmt = (n) => formatMoney(n, currency, showDecimals)

  const primaryHex = cleanHex(design.primaryColor, '1D4ED8')
  const secondaryHex = cleanHex(design.secondaryColor, '0EA5E9')
  const headerTextHex = cleanHex(getContrastText(`#${primaryHex}`), 'FFFFFF')

  const validUntil = formatReadableDate(addDaysToDate(quote.date, quote.validityDays))

  // Preparar imágenes (logo y firma) rasterizadas a PNG para compatibilidad garantizada
  const logoPng = design.logoDataUrl ? await rasterizeDataUrlToPng(design.logoDataUrl, 280) : null
  const signaturePng =
    quote.toggles?.showSignature && design.signatureDataUrl
      ? await rasterizeDataUrlToPng(design.signatureDataUrl, 260)
      : null

  const headerLeftParagraphs = []
  if (logoPng) {
    const targetH = Math.min(54, Math.max(28, Math.round((logoPng.height / logoPng.width) * 130)))
    const targetW = Math.round((logoPng.width / logoPng.height) * targetH)
    headerLeftParagraphs.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new ImageRun({
            data: dataUrlToUint8Array(logoPng.pngDataUrl),
            transformation: { width: Math.min(150, targetW), height: targetH },
            type: 'png',
          }),
        ],
      })
    )
  }

  headerLeftParagraphs.push(
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: business.name || 'Mi Negocio',
          bold: true,
          size: 28,
          color: headerTextHex,
        }),
      ],
    })
  )

  const bizDetails = [
    business.taxId ? `${business.taxIdLabel || 'ID Fiscal'}: ${business.taxId}` : '',
    [business.email, business.phone].filter(Boolean).join(' · '),
    business.address || '',
    business.website || '',
  ].filter(Boolean)

  bizDetails.forEach((line) => {
    headerLeftParagraphs.push(
      new Paragraph({
        spacing: { after: 20 },
        children: [new TextRun({ text: line, size: 18, color: headerTextHex })],
      })
    )
  })

  const headerRightParagraphs = [
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: quote.documentType || 'COTIZACIÓN',
          bold: true,
          size: 32,
          color: headerTextHex,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: `Folio: ${quote.folio || 'COT-001'}`,
          bold: true,
          size: 22,
          color: headerTextHex,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { after: 20 },
      children: [
        new TextRun({
          text: `Fecha: ${formatReadableDate(quote.date)}`,
          size: 18,
          color: headerTextHex,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({
          text: `Válida hasta: ${validUntil}`,
          size: 18,
          color: headerTextHex,
        }),
      ],
    }),
  ]

  // Encabezado con banda de marca
  const headerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 60, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            shading: { type: ShadingType.CLEAR, fill: primaryHex },
            margins: { top: 220, bottom: 220, left: 260, right: 160 },
            children: headerLeftParagraphs,
          }),
          new TableCell({
            width: { size: 40, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            shading: { type: ShadingType.CLEAR, fill: primaryHex },
            margins: { top: 220, bottom: 220, left: 160, right: 260 },
            verticalAlign: VerticalAlign.CENTER,
            children: headerRightParagraphs,
          }),
        ],
      }),
    ],
  })

  // Sección de Cliente y Proyecto
  const clientLines = [
    quote.client?.name ? { label: '', text: quote.client.name, bold: true } : null,
    quote.client?.contactPerson ? { label: 'Atención: ', text: quote.client.contactPerson } : null,
    quote.client?.taxId ? { label: 'ID Fiscal: ', text: quote.client.taxId } : null,
    quote.client?.email ? { label: 'Correo: ', text: quote.client.email } : null,
    quote.client?.phone ? { label: 'Tel: ', text: quote.client.phone } : null,
    quote.client?.address ? { label: 'Dirección: ', text: quote.client.address } : null,
  ].filter(Boolean)

  const infoTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 58, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            shading: { type: ShadingType.CLEAR, fill: 'F8FAFC' },
            margins: { top: 140, bottom: 140, left: 180, right: 180 },
            children: [
              new Paragraph({
                spacing: { after: 60 },
                children: [
                  new TextRun({
                    text: 'PREPARADO PARA',
                    bold: true,
                    size: 16,
                    color: primaryHex,
                  }),
                ],
              }),
              ...(clientLines.length > 0
                ? clientLines.map(
                    (c) =>
                      new Paragraph({
                        spacing: { after: 25 },
                        children: [
                          ...(c.label
                            ? [new TextRun({ text: c.label, bold: true, size: 18, color: '475569' })]
                            : []),
                          new TextRun({
                            text: c.text,
                            bold: Boolean(c.bold),
                            size: c.bold ? 21 : 18,
                            color: '0F172A',
                          }),
                        ],
                      })
                  )
                : [
                    new Paragraph({
                      children: [new TextRun({ text: 'Cliente general', size: 18, color: '64748B' })],
                    }),
                  ]),
            ],
          }),
          new TableCell({
            width: { size: 42, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            shading: { type: ShadingType.CLEAR, fill: 'F8FAFC' },
            margins: { top: 140, bottom: 140, left: 180, right: 180 },
            children: [
              new Paragraph({
                spacing: { after: 60 },
                children: [
                  new TextRun({
                    text: 'PROYECTO / REFERENCIA',
                    bold: true,
                    size: 16,
                    color: primaryHex,
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 80 },
                children: [
                  new TextRun({
                    text: quote.projectTitle || 'Propuesta Comercial',
                    bold: true,
                    size: 21,
                    color: '0F172A',
                  }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: 'Moneda: ', bold: true, size: 18, color: '475569' }),
                  new TextRun({ text: currency, size: 18, color: '0F172A' }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  })

  // Tabla de conceptos
  const showItemTax = quote.taxMode === 'item'
  const showItemDiscount = totals.hasItemDiscounts

  const colHeaders = [
    { text: 'Descripción', align: AlignmentType.LEFT },
    { text: quote.unitColumnLabel || 'Unidad', align: AlignmentType.CENTER },
    { text: 'Cant.', align: AlignmentType.RIGHT },
    { text: 'Precio Unit.', align: AlignmentType.RIGHT },
  ]
  if (showItemDiscount) colHeaders.push({ text: 'Desc.', align: AlignmentType.RIGHT })
  if (showItemTax) colHeaders.push({ text: 'Imp.', align: AlignmentType.RIGHT })
  colHeaders.push({ text: 'Importe', align: AlignmentType.RIGHT })

  const itemRows = [
    new TableRow({
      tableHeader: true,
      children: colHeaders.map(
        (h) =>
          new TableCell({
            borders: NO_BORDERS,
            shading: { type: ShadingType.CLEAR, fill: primaryHex },
            margins: { top: 110, bottom: 110, left: 100, right: 100 },
            children: [
              new Paragraph({
                alignment: h.align,
                children: [
                  new TextRun({
                    text: h.text,
                    bold: true,
                    size: 18,
                    color: headerTextHex,
                  }),
                ],
              }),
            ],
          })
      ),
    }),
  ]

  totals.computedItems.forEach((item, index) => {
    const rowFill = item.isOptional ? 'FFFBEB' : index % 2 === 1 ? 'F8FAFC' : 'FFFFFF'
    const descChildren = [
      new Paragraph({
        spacing: { after: item.details ? 30 : 0 },
        children: [
          new TextRun({
            text: item.description || 'Concepto sin título',
            bold: true,
            size: 19,
            color: '0F172A',
          }),
          ...(item.isOptional
            ? [
                new TextRun({
                  text: '  [OPCIONAL — No incluido en total]',
                  bold: true,
                  size: 15,
                  color: 'B45309',
                }),
              ]
            : []),
        ],
      }),
    ]
    if (item.details) {
      descChildren.push(
        new Paragraph({
          children: [new TextRun({ text: item.details, size: 17, color: '475569' })],
        })
      )
    }

    const cells = [
      new TableCell({
        borders: LIGHT_CELL_BORDERS,
        shading: { type: ShadingType.CLEAR, fill: rowFill },
        margins: { top: 100, bottom: 100, left: 100, right: 100 },
        children: descChildren,
      }),
      new TableCell({
        borders: LIGHT_CELL_BORDERS,
        shading: { type: ShadingType.CLEAR, fill: rowFill },
        margins: { top: 100, bottom: 100, left: 80, right: 80 },
        verticalAlign: VerticalAlign.CENTER,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: item.unit || '—', size: 18, color: '334155' })],
          }),
        ],
      }),
      new TableCell({
        borders: LIGHT_CELL_BORDERS,
        shading: { type: ShadingType.CLEAR, fill: rowFill },
        margins: { top: 100, bottom: 100, left: 80, right: 80 },
        verticalAlign: VerticalAlign.CENTER,
        children: [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ text: String(item.quantity), size: 18, color: '0F172A' })],
          }),
        ],
      }),
      new TableCell({
        borders: LIGHT_CELL_BORDERS,
        shading: { type: ShadingType.CLEAR, fill: rowFill },
        margins: { top: 100, bottom: 100, left: 80, right: 80 },
        verticalAlign: VerticalAlign.CENTER,
        children: [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ text: fmt(item.unitPrice), size: 18, color: '0F172A' })],
          }),
        ],
      }),
    ]

    if (showItemDiscount) {
      cells.push(
        new TableCell({
          borders: LIGHT_CELL_BORDERS,
          shading: { type: ShadingType.CLEAR, fill: rowFill },
          margins: { top: 100, bottom: 100, left: 80, right: 80 },
          verticalAlign: VerticalAlign.CENTER,
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: item.discountPercent > 0 ? `${item.discountPercent}%` : '—',
                  size: 18,
                  color: '475569',
                }),
              ],
            }),
          ],
        })
      )
    }

    if (showItemTax) {
      cells.push(
        new TableCell({
          borders: LIGHT_CELL_BORDERS,
          shading: { type: ShadingType.CLEAR, fill: rowFill },
          margins: { top: 100, bottom: 100, left: 80, right: 80 },
          verticalAlign: VerticalAlign.CENTER,
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: `${item.taxRate || 0}%`,
                  size: 18,
                  color: '475569',
                }),
              ],
            }),
          ],
        })
      )
    }

    cells.push(
      new TableCell({
        borders: LIGHT_CELL_BORDERS,
        shading: { type: ShadingType.CLEAR, fill: rowFill },
        margins: { top: 100, bottom: 100, left: 80, right: 100 },
        verticalAlign: VerticalAlign.CENTER,
        children: [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({
                text: fmt(item.lineTotal),
                bold: true,
                size: 18,
                color: item.isOptional ? 'B45309' : '0F172A',
              }),
            ],
          }),
        ],
      })
    )

    itemRows.push(new TableRow({ children: cells }))
  })

  const itemsTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: itemRows,
  })

  // Tabla de totales alineada a la derecha
  const summaryLines = [{ label: 'Subtotal', value: fmt(totals.subtotal) }]
  if (totals.globalDiscountAmount > 0) {
    const discLabel =
      quote.globalDiscountType === 'percent'
        ? `Descuento (${quote.globalDiscountValue}%)`
        : 'Descuento global'
    summaryLines.push({ label: discLabel, value: `-${fmt(totals.globalDiscountAmount)}` })
  }
  if (totals.taxAmount > 0) {
    const taxLabel =
      quote.taxMode === 'global'
        ? `${quote.globalTaxName || 'IVA'} (${quote.globalTaxRate}%)`
        : 'Impuestos'
    summaryLines.push({ label: taxLabel, value: fmt(totals.taxAmount) })
  }
  if (totals.shippingAmount > 0) {
    summaryLines.push({ label: 'Envío / Logística', value: fmt(totals.shippingAmount) })
  }

  const summaryRows = summaryLines.map(
    (row) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: 55, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            children: [],
          }),
          new TableCell({
            width: { size: 25, type: WidthType.PERCENTAGE },
            borders: LIGHT_CELL_BORDERS,
            margins: { top: 70, bottom: 70, left: 100, right: 100 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ text: row.label, size: 18, color: '475569' })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 20, type: WidthType.PERCENTAGE },
            borders: LIGHT_CELL_BORDERS,
            margins: { top: 70, bottom: 70, left: 100, right: 100 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ text: row.value, bold: true, size: 18, color: '0F172A' })],
              }),
            ],
          }),
        ],
      })
  )

  summaryRows.push(
    new TableRow({
      children: [
        new TableCell({
          width: { size: 55, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          children: [],
        }),
        new TableCell({
          width: { size: 25, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          shading: { type: ShadingType.CLEAR, fill: primaryHex },
          margins: { top: 110, bottom: 110, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: `TOTAL (${currency})`,
                  bold: true,
                  size: 20,
                  color: headerTextHex,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 20, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          shading: { type: ShadingType.CLEAR, fill: primaryHex },
          margins: { top: 110, bottom: 110, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: fmt(totals.total),
                  bold: true,
                  size: 22,
                  color: headerTextHex,
                }),
              ],
            }),
          ],
        }),
      ],
    })
  )

  const totalsTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: summaryRows,
  })

  // Condiciones y bloques opcionales
  const extraSections = []
  const addTextSection = (title, content) => {
    if (!content || !content.trim()) return
    extraSections.push(
      new Paragraph({
        spacing: { before: 160, after: 40 },
        children: [new TextRun({ text: title.toUpperCase(), bold: true, size: 17, color: primaryHex })],
      }),
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: content, size: 18, color: '334155' })],
      })
    )
  }

  if (quote.toggles?.showPaymentTerms) addTextSection('Condiciones de pago', quote.paymentTerms)
  if (quote.toggles?.showDeliveryTime) addTextSection('Tiempo de entrega', quote.deliveryTime)
  if (quote.toggles?.showBankInfo) addTextSection('Datos bancarios', quote.bankInfo)
  if (quote.toggles?.showNotes) addTextSection('Notas adicionales', quote.notes)

  if (totals.hasOptionalItems) {
    extraSections.push(
      new Paragraph({
        spacing: { before: 120, after: 40 },
        children: [
          new TextRun({
            text: `Nota sobre extras opcionales: los conceptos marcados como OPCIONAL suman ${fmt(totals.optionalSubtotal)} y no están incluidos en el total principal.`,
            italics: true,
            size: 17,
            color: '92400E',
          }),
        ],
      })
    )
  }

  if (quote.toggles?.showSignature) {
    extraSections.push(new Paragraph({ spacing: { before: 240 }, children: [] }))
    if (signaturePng) {
      const sigH = Math.min(52, Math.max(28, Math.round((signaturePng.height / signaturePng.width) * 140)))
      const sigW = Math.round((signaturePng.width / signaturePng.height) * sigH)
      extraSections.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new ImageRun({
              data: dataUrlToUint8Array(signaturePng.pngDataUrl),
              transformation: { width: Math.min(160, sigW), height: sigH },
              type: 'png',
            }),
          ],
        })
      )
    }
    extraSections.push(
      new Paragraph({
        spacing: { after: 20 },
        children: [
          new TextRun({
            text: '__________________________________',
            color: secondaryHex,
            size: 18,
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: 20 },
        children: [
          new TextRun({
            text: design.signatureName || business.name || 'Firma Autorizada',
            bold: true,
            size: 19,
            color: '0F172A',
          }),
        ],
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: design.signatureRole || '',
            size: 17,
            color: '64748B',
          }),
        ],
      })
    )
  }

  const doc = new Document({
    creator: business.name || 'CotizaFácil',
    title: `${quote.documentType} ${quote.folio}`,
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, right: 720, bottom: 720, left: 720 },
          },
        },
        children: [
          headerTable,
          new Paragraph({ spacing: { before: 160, after: 80 }, children: [] }),
          infoTable,
          new Paragraph({ spacing: { before: 180, after: 80 }, children: [] }),
          itemsTable,
          new Paragraph({ spacing: { before: 140, after: 40 }, children: [] }),
          totalsTable,
          ...extraSections,
        ],
      },
    ],
  })

  const blob = await Packer.toBlob(doc)
  const filename = `${buildExportBaseName(quote)}.docx`
  saveAs(blob, filename)
  return filename
}
