import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import {
  addDaysToDate,
  calculateQuoteTotals,
  formatReadableDate,
  getCurrencyInfo,
} from './calculations'
import { getContrastText, rasterizeDataUrlToPng } from './colorExtractor'
import { buildExportBaseName } from './exportPdf'

function argb(hex, fallback = '1D4ED8') {
  const clean = (hex || fallback).replace('#', '').trim().toUpperCase()
  const safe = /^[0-9A-F]{6}$/.test(clean) ? clean : fallback
  return `FF${safe}`
}

/**
 * Genera un libro Excel (.xlsx) real con:
 * - Logo embebido y colores corporativos de marca
 * - Fórmulas dinámicas reales (=C*D*(1-E/100), =SUM(...), descuento, impuesto y total)
 * - Ítems opcionales separados debajo del total para que SUM() nunca los incluya por error
 */
export async function exportQuoteToExcel(quote, profile) {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = profile?.business?.name || 'BZart Web - Cotiza'
  workbook.created = new Date()

  const sheet = workbook.addWorksheet(quote.folio || 'Cotizacion', {
    views: [{ showGridLines: true }],
    pageSetup: {
      paperSize: profile?.design?.paperSize === 'a4' ? 9 : 1,
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  })

  const business = profile?.business || {}
  const design = profile?.design || {}
  const currencyInfo = getCurrencyInfo(design.currency || 'USD')
  const showDecimals = design.showDecimals !== false
  const moneyFmt = showDecimals
    ? `"${currencyInfo.symbol} "#,##0.00`
    : `"${currencyInfo.symbol} "#,##0`

  const primaryArgb = argb(design.primaryColor, '1D4ED8')
  const headerTextArgb = argb(getContrastText(design.primaryColor || '#1D4ED8'), 'FFFFFF')

  const showItemTax = quote.taxMode === 'item'
  const totals = calculateQuoteTotals(quote)

  // Columnas base (A..G o A..H si hay impuesto por renglón)
  sheet.columns = showItemTax
    ? [
        { key: 'num', width: 6 },
        { key: 'desc', width: 42 },
        { key: 'unit', width: 13 },
        { key: 'qty', width: 10 },
        { key: 'price', width: 15 },
        { key: 'disc', width: 11 },
        { key: 'tax', width: 11 },
        { key: 'total', width: 17 },
      ]
    : [
        { key: 'num', width: 6 },
        { key: 'desc', width: 46 },
        { key: 'unit', width: 14 },
        { key: 'qty', width: 10 },
        { key: 'price', width: 16 },
        { key: 'disc', width: 12 },
        { key: 'total', width: 18 },
      ]

  const lastColLetter = showItemTax ? 'H' : 'G'
  const totalColLetter = lastColLetter
  const labelColLetter = showItemTax ? 'G' : 'F'

  // Banda superior de encabezado
  sheet.mergeCells(`A1:${lastColLetter}1`)
  const titleCell = sheet.getCell('A1')
  titleCell.value = `${quote.documentType || 'COTIZACIÓN'}  ·  ${quote.folio || 'COT-001'}`
  titleCell.font = { name: 'Calibri', size: 16, bold: true, color: { argb: headerTextArgb } }
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryArgb } }
  titleCell.alignment = { vertical: 'middle', horizontal: 'right', indent: 1 }
  sheet.getRow(1).height = 38

  // Insertar logo en esquina superior izquierda si existe
  if (design.logoDataUrl) {
    const logoPng = await rasterizeDataUrlToPng(design.logoDataUrl, 260)
    if (logoPng) {
      const imageId = workbook.addImage({
        base64: logoPng.pngDataUrl,
        extension: 'png',
      })
      const h = 44
      const w = Math.min(150, Math.round((logoPng.width / logoPng.height) * h))
      sheet.addImage(imageId, {
        tl: { col: 0.15, row: 0.1 },
        ext: { width: w, height: h },
      })
    }
  }

  // Datos de Emisor y Cliente
  const validUntil = formatReadableDate(addDaysToDate(quote.date, quote.validityDays))

  sheet.getCell('A3').value = 'EMISOR'
  sheet.getCell('A3').font = { bold: true, size: 10, color: { argb: primaryArgb } }
  sheet.getCell('A4').value = business.name || 'Mi Negocio'
  sheet.getCell('A4').font = { bold: true, size: 12 }
  sheet.getCell('A5').value = business.taxId
    ? `${business.taxIdLabel || 'ID Fiscal'}: ${business.taxId}`
    : ''
  sheet.getCell('A6').value = [business.email, business.phone].filter(Boolean).join(' · ')
  sheet.getCell('A7').value = business.address || ''

  sheet.getCell('D3').value = 'CLIENTE'
  sheet.getCell('D3').font = { bold: true, size: 10, color: { argb: primaryArgb } }
  sheet.getCell('D4').value = quote.client?.name || 'Cliente general'
  sheet.getCell('D4').font = { bold: true, size: 12 }
  sheet.getCell('D5').value = quote.client?.contactPerson
    ? `Atención: ${quote.client.contactPerson}`
    : ''
  sheet.getCell('D6').value = [quote.client?.email, quote.client?.phone].filter(Boolean).join(' · ')
  sheet.getCell('D7').value = `Fecha: ${formatReadableDate(quote.date)} | Válida hasta: ${validUntil}`

  if (quote.projectTitle) {
    sheet.mergeCells(`A9:${lastColLetter}9`)
    sheet.getCell('A9').value = `Proyecto: ${quote.projectTitle}`
    sheet.getCell('A9').font = { bold: true, size: 11, color: { argb: 'FF0F172A' } }
    sheet.getCell('A9').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } }
    sheet.getRow(9).height = 22
  }

  // Encabezado de tabla principal
  const headerRowIndex = 11
  const headers = showItemTax
    ? ['#', 'Descripción', quote.unitColumnLabel || 'Unidad', 'Cant.', 'Precio Unit.', 'Desc. %', 'Imp. %', 'Total Línea']
    : ['#', 'Descripción', quote.unitColumnLabel || 'Unidad', 'Cant.', 'Precio Unit.', 'Desc. %', 'Subtotal']

  const headerRow = sheet.getRow(headerRowIndex)
  headerRow.values = headers
  headerRow.height = 24
  headerRow.eachCell((cell, colNumber) => {
    cell.font = { bold: true, size: 10, color: { argb: headerTextArgb } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryArgb } }
    cell.alignment = {
      vertical: 'middle',
      horizontal: colNumber <= 2 ? 'left' : colNumber === 3 ? 'center' : 'right',
    }
  })

  const mainItems = totals.computedItems.filter((i) => !i.isOptional)
  const optionalItems = totals.computedItems.filter((i) => i.isOptional)

  let currentRow = headerRowIndex + 1
  const firstMainRow = currentRow

  if (mainItems.length === 0) {
    // Fila vacía neutra para mantener fórmulas SUM válidas
    const row = sheet.getRow(currentRow)
    row.values = showItemTax ? [1, 'Sin conceptos principales', '', 0, 0, 0, 0, 0] : [1, 'Sin conceptos principales', '', 0, 0, 0, 0]
    currentRow += 1
  } else {
    mainItems.forEach((item, idx) => {
      const r = currentRow
      const row = sheet.getRow(r)
      const fullDesc = item.details ? `${item.description}\n${item.details}` : item.description
      const discDecimal = (Number(item.discountPercent) || 0) / 100
      const taxDecimal = (Number(item.taxRate) || 0) / 100

      if (showItemTax) {
        row.values = [
          idx + 1,
          fullDesc,
          item.unit || 'Unidad',
          Number(item.quantity) || 0,
          Number(item.unitPrice) || 0,
          discDecimal,
          taxDecimal,
          { formula: `D${r}*E${r}*(1-F${r})*(1+G${r})` },
        ]
      } else {
        row.values = [
          idx + 1,
          fullDesc,
          item.unit || 'Unidad',
          Number(item.quantity) || 0,
          Number(item.unitPrice) || 0,
          discDecimal,
          { formula: `D${r}*E${r}*(1-F${r})` },
        ]
      }

      row.getCell(2).alignment = { wrapText: true, vertical: 'middle' }
      row.getCell(3).alignment = { horizontal: 'center', vertical: 'middle' }
      row.getCell(4).alignment = { horizontal: 'right', vertical: 'middle' }
      row.getCell(5).numFmt = moneyFmt
      row.getCell(6).numFmt = '0.0%'
      if (showItemTax) {
        row.getCell(7).numFmt = '0.0%'
        row.getCell(8).numFmt = moneyFmt
        row.getCell(8).font = { bold: true }
      } else {
        row.getCell(7).numFmt = moneyFmt
        row.getCell(7).font = { bold: true }
      }

      const fillArgb = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF'
      row.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } }
        cell.border = {
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        }
      })

      currentRow += 1
    })
  }

  const lastMainRow = currentRow - 1

  // Bloque de totales con fórmulas reales
  currentRow += 1
  const subtotalRow = currentRow
  sheet.getCell(`${labelColLetter}${subtotalRow}`).value = 'Subtotal'
  sheet.getCell(`${labelColLetter}${subtotalRow}`).alignment = { horizontal: 'right' }
  sheet.getCell(`${labelColLetter}${subtotalRow}`).font = { bold: true }
  sheet.getCell(`${totalColLetter}${subtotalRow}`).value = {
    formula: `SUM(${totalColLetter}${firstMainRow}:${totalColLetter}${lastMainRow})`,
  }
  sheet.getCell(`${totalColLetter}${subtotalRow}`).numFmt = moneyFmt
  sheet.getCell(`${totalColLetter}${subtotalRow}`).font = { bold: true }
  currentRow += 1

  let discountRow = null
  if (quote.toggles?.showGlobalDiscount && Number(quote.globalDiscountValue) > 0) {
    discountRow = currentRow
    const isFixed = quote.globalDiscountType === 'fixed'
    sheet.getCell(`${labelColLetter}${discountRow}`).value = isFixed
      ? 'Descuento Global'
      : `Descuento (${quote.globalDiscountValue}%)`
    sheet.getCell(`${labelColLetter}${discountRow}`).alignment = { horizontal: 'right' }
    sheet.getCell(`${totalColLetter}${discountRow}`).value = isFixed
      ? -Math.abs(Number(quote.globalDiscountValue))
      : { formula: `-${totalColLetter}${subtotalRow}*${Number(quote.globalDiscountValue) / 100}` }
    sheet.getCell(`${totalColLetter}${discountRow}`).numFmt = moneyFmt
    currentRow += 1
  }

  let taxRow = null
  if (quote.taxMode === 'global' && Number(quote.globalTaxRate) > 0) {
    taxRow = currentRow
    const baseExpr = discountRow
      ? `(${totalColLetter}${subtotalRow}+${totalColLetter}${discountRow})`
      : `${totalColLetter}${subtotalRow}`
    sheet.getCell(`${labelColLetter}${taxRow}`).value = `${quote.globalTaxName || 'IVA'} (${quote.globalTaxRate}%)`
    sheet.getCell(`${labelColLetter}${taxRow}`).alignment = { horizontal: 'right' }
    sheet.getCell(`${totalColLetter}${taxRow}`).value = {
      formula: `${baseExpr}*${Number(quote.globalTaxRate) / 100}`,
    }
    sheet.getCell(`${totalColLetter}${taxRow}`).numFmt = moneyFmt
    currentRow += 1
  }

  let shippingRow = null
  if (quote.toggles?.showShipping && Number(quote.shippingAmount) > 0) {
    shippingRow = currentRow
    sheet.getCell(`${labelColLetter}${shippingRow}`).value = 'Envío / Logística'
    sheet.getCell(`${labelColLetter}${shippingRow}`).alignment = { horizontal: 'right' }
    sheet.getCell(`${totalColLetter}${shippingRow}`).value = Number(quote.shippingAmount) || 0
    sheet.getCell(`${totalColLetter}${shippingRow}`).numFmt = moneyFmt
    currentRow += 1
  }

  // Gran Total
  const grandTotalRow = currentRow
  const sumParts = [
    `${totalColLetter}${subtotalRow}`,
    discountRow ? `${totalColLetter}${discountRow}` : null,
    taxRow ? `${totalColLetter}${taxRow}` : null,
    shippingRow ? `${totalColLetter}${shippingRow}` : null,
  ].filter(Boolean)

  const totalLabelCell = sheet.getCell(`${labelColLetter}${grandTotalRow}`)
  totalLabelCell.value = `TOTAL (${currencyInfo.code})`
  totalLabelCell.alignment = { horizontal: 'right', vertical: 'middle' }
  totalLabelCell.font = { bold: true, size: 11, color: { argb: headerTextArgb } }
  totalLabelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryArgb } }

  const totalValCell = sheet.getCell(`${totalColLetter}${grandTotalRow}`)
  totalValCell.value = { formula: `SUM(${sumParts.join(',')})` }
  totalValCell.numFmt = moneyFmt
  totalValCell.font = { bold: true, size: 12, color: { argb: headerTextArgb } }
  totalValCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryArgb } }
  sheet.getRow(grandTotalRow).height = 26
  currentRow += 2

  // Sección separada de Ítems Opcionales (NO incluidos en el Total)
  if (optionalItems.length > 0) {
    sheet.mergeCells(`A${currentRow}:${lastColLetter}${currentRow}`)
    const optHeader = sheet.getCell(`A${currentRow}`)
    optHeader.value = 'CONCEPTOS OPCIONALES / EXTRAS (No incluidos en el Total principal)'
    optHeader.font = { bold: true, size: 10, color: { argb: 'FF92400E' } }
    optHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } }
    sheet.getRow(currentRow).height = 22
    currentRow += 1

    optionalItems.forEach((item, idx) => {
      const r = currentRow
      const row = sheet.getRow(r)
      const fullDesc = item.details ? `${item.description}\n${item.details}` : item.description
      const discDecimal = (Number(item.discountPercent) || 0) / 100
      const taxDecimal = (Number(item.taxRate) || 0) / 100

      if (showItemTax) {
        row.values = [
          `OP${idx + 1}`,
          fullDesc,
          item.unit || 'Unidad',
          Number(item.quantity) || 0,
          Number(item.unitPrice) || 0,
          discDecimal,
          taxDecimal,
          { formula: `D${r}*E${r}*(1-F${r})*(1+G${r})` },
        ]
        row.getCell(7).numFmt = '0.0%'
        row.getCell(8).numFmt = moneyFmt
      } else {
        row.values = [
          `OP${idx + 1}`,
          fullDesc,
          item.unit || 'Unidad',
          Number(item.quantity) || 0,
          Number(item.unitPrice) || 0,
          discDecimal,
          { formula: `D${r}*E${r}*(1-F${r})` },
        ]
        row.getCell(7).numFmt = moneyFmt
      }
      row.getCell(2).alignment = { wrapText: true, vertical: 'middle' }
      row.getCell(5).numFmt = moneyFmt
      row.getCell(6).numFmt = '0.0%'
      row.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBEB' } }
      })
      currentRow += 1
    })
    currentRow += 1
  }

  // Condiciones y datos adicionales
  const addInfoBlock = (title, text) => {
    if (!text || !text.trim()) return
    sheet.getCell(`A${currentRow}`).value = title
    sheet.getCell(`A${currentRow}`).font = { bold: true, size: 10, color: { argb: primaryArgb } }
    currentRow += 1
    sheet.mergeCells(`A${currentRow}:${lastColLetter}${currentRow}`)
    sheet.getCell(`A${currentRow}`).value = text
    sheet.getCell(`A${currentRow}`).alignment = { wrapText: true }
    currentRow += 2
  }

  if (quote.toggles?.showPaymentTerms) addInfoBlock('CONDICIONES DE PAGO', quote.paymentTerms)
  if (quote.toggles?.showDeliveryTime) addInfoBlock('TIEMPO DE ENTREGA', quote.deliveryTime)
  if (quote.toggles?.showBankInfo) addInfoBlock('DATOS BANCARIOS', quote.bankInfo)
  if (quote.toggles?.showNotes) addInfoBlock('NOTAS ADICIONALES', quote.notes)

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const filename = `${buildExportBaseName(quote)}.xlsx`
  saveAs(blob, filename)
  return filename
}
