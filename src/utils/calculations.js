import { CURRENCIES } from './constants'

export function getCurrencyInfo(code) {
  return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0]
}

export function formatMoney(amount, currencyCode = 'USD', showDecimals = true) {
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0
  const info = getCurrencyInfo(currencyCode)
  const digits = showDecimals ? 2 : 0
  try {
    const formattedNumber = new Intl.NumberFormat(info.locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(safe)
    return `${info.symbol} ${formattedNumber}`
  } catch {
    return `${info.symbol} ${safe.toFixed(digits)}`
  }
}

export function addDaysToDate(isoDate, days) {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return isoDate
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + (Number(days) || 0))
  const ny = date.getFullYear()
  const nm = String(date.getMonth() + 1).padStart(2, '0')
  const nd = String(date.getDate()).padStart(2, '0')
  return `${ny}-${nm}-${nd}`
}

export function formatReadableDate(isoDate) {
  if (!isoDate) return '—'
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return isoDate
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Calcula todos los montos de la cotización.
 * Los conceptos marcados como `isOptional` se calculan individualmente para mostrarse
 * al cliente, pero NO se suman al subtotal ni al total principal.
 */
export function calculateQuoteTotals(quote) {
  const items = Array.isArray(quote?.items) ? quote.items : []
  const taxMode = quote?.taxMode || 'global'
  const globalTaxRate = Number(quote?.globalTaxRate) || 0

  let subtotal = 0
  let itemDiscountsTotal = 0
  let itemTaxTotal = 0
  let optionalSubtotal = 0

  const computedItems = items.map((item) => {
    const qty = Math.max(0, Number(item.quantity) || 0)
    const unitPrice = Math.max(0, Number(item.unitPrice) || 0)
    const discountPct = Math.min(100, Math.max(0, Number(item.discountPercent) || 0))
    const itemTaxRate = Math.max(0, Number(item.taxRate) || 0)

    const gross = qty * unitPrice
    const discountAmount = gross * (discountPct / 100)
    const net = gross - discountAmount
    const taxAmount = taxMode === 'item' ? net * (itemTaxRate / 100) : 0
    const lineTotal = taxMode === 'item' ? net + taxAmount : net

    if (item.isOptional) {
      optionalSubtotal += lineTotal
    } else {
      subtotal += net
      itemDiscountsTotal += discountAmount
      itemTaxTotal += taxAmount
    }

    return {
      ...item,
      gross,
      discountAmount,
      net,
      taxAmount,
      lineTotal,
    }
  })

  const showGlobalDiscount = Boolean(quote?.toggles?.showGlobalDiscount)
  const rawGlobalDiscount = Math.max(0, Number(quote?.globalDiscountValue) || 0)
  const globalDiscountAmount = showGlobalDiscount
    ? quote?.globalDiscountType === 'fixed'
      ? Math.min(subtotal, rawGlobalDiscount)
      : subtotal * (Math.min(100, rawGlobalDiscount) / 100)
    : 0

  const taxableBase = Math.max(0, subtotal - globalDiscountAmount)
  const taxAmount =
    taxMode === 'global'
      ? taxableBase * (globalTaxRate / 100)
      : taxMode === 'item'
        ? itemTaxTotal
        : 0

  const shippingAmount = quote?.toggles?.showShipping
    ? Math.max(0, Number(quote?.shippingAmount) || 0)
    : 0

  const total = taxableBase + taxAmount + shippingAmount

  return {
    computedItems,
    subtotal,
    itemDiscountsTotal,
    globalDiscountAmount,
    taxableBase,
    taxAmount,
    shippingAmount,
    total,
    optionalSubtotal,
    hasOptionalItems: items.some((i) => i.isOptional),
    hasItemDiscounts: items.some((i) => Number(i.discountPercent) > 0),
  }
}

/**
 * Construye un resumen limpio y persuasivo listo para enviar por WhatsApp.
 */
export function buildWhatsAppSummary(quote, profile) {
  const totals = calculateQuoteTotals(quote)
  const currency = profile?.design?.currency || 'USD'
  const showDecimals = profile?.design?.showDecimals !== false
  const fmt = (val) => formatMoney(val, currency, showDecimals)

  const validUntil = formatReadableDate(addDaysToDate(quote.date, quote.validityDays))
  const businessName = profile?.business?.name || 'Nuestro negocio'
  const clientName = quote?.client?.contactPerson || quote?.client?.name || 'estimado/a cliente'

  const mainItems = totals.computedItems.filter((i) => !i.isOptional)
  const optionalItems = totals.computedItems.filter((i) => i.isOptional)

  const lines = [
    `Hola *${clientName}*, le comparto el resumen de su *${quote.documentType}* (${quote.folio}):`,
    '',
  ]

  if (quote.projectTitle) {
    lines.push(`*Proyecto:* ${quote.projectTitle}`)
  }
  lines.push(`*Emisor:* ${businessName}`)
  lines.push(`*Fecha:* ${formatReadableDate(quote.date)} · *Válida hasta:* ${validUntil}`)
  lines.push('')
  lines.push('*Detalle:*')

  mainItems.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. ${item.description || 'Concepto'} (${item.quantity} ${item.unit || ''}) — ${fmt(item.lineTotal)}`
    )
  })

  if (optionalItems.length > 0) {
    lines.push('')
    lines.push('*Extras opcionales (no incluidos en el total):*')
    optionalItems.forEach((item) => {
      lines.push(`• ${item.description || 'Opcional'} — ${fmt(item.lineTotal)}`)
    })
  }

  lines.push('')
  lines.push(`Subtotal: ${fmt(totals.subtotal)}`)
  if (totals.globalDiscountAmount > 0) {
    lines.push(`Descuento: -${fmt(totals.globalDiscountAmount)}`)
  }
  if (totals.taxAmount > 0) {
    const label = quote.taxMode === 'global' ? `${quote.globalTaxName || 'IVA'} (${quote.globalTaxRate}%)` : 'Impuestos'
    lines.push(`${label}: ${fmt(totals.taxAmount)}`)
  }
  if (totals.shippingAmount > 0) {
    lines.push(`Envío: ${fmt(totals.shippingAmount)}`)
  }
  lines.push(`*TOTAL: ${fmt(totals.total)} ${currency}*`)

  if (quote.toggles?.showPaymentTerms && quote.paymentTerms) {
    lines.push('')
    lines.push(`*Condiciones de pago:* ${quote.paymentTerms}`)
  }

  lines.push('')
  lines.push('Quedo atento a sus comentarios para proceder. ¡Saludos!')

  return lines.join('\n')
}
