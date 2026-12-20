import React, { forwardRef } from 'react'
import {
  addDaysToDate,
  calculateQuoteTotals,
  formatMoney,
  formatReadableDate,
} from '../utils/calculations'
import {
  ensurePrintableAccent,
  getContrastText,
  getRelativeLuminance,
  hexToRgba,
} from '../utils/colorExtractor'
import { FONT_OPTIONS, PAPER_SIZES } from '../utils/constants'

const QuoteDocument = forwardRef(function QuoteDocument({ quote, profile }, ref) {
  const business = profile?.business || {}
  const design = profile?.design || {}

  const template = design.template || 'modern'
  const primary = design.primaryColor || '#27272A'
  const secondary = design.secondaryColor || '#73020C'

  // Hoja SIEMPRE en blanco (#FFFFFF) para impresión profesional;
  // la zona del logotipo/cabecera se adapta a `logoBgColor` en TODAS las 4 plantillas.
  const rawLogoBg = (design.logoBgColor || '#FFFFFF').toUpperCase()
  const hasCustomLogoBg = rawLogoBg !== '#FFFFFF' && rawLogoBg !== '#FFF'
  const logoBgText = getContrastText(rawLogoBg)
  const logoBgIsDark = getRelativeLuminance(rawLogoBg) < 0.35

  // Acento seguro para títulos sobre hoja blanca (evita texto amarillo pálido/blanco ilegible)
  const printableAccent = ensurePrintableAccent(primary)
  const primaryContrast = getContrastText(primary)
  const secondaryContrast = getContrastText(secondary)
  const softPrimaryBg = hexToRgba(printableAccent, 0.07)
  const softPrimaryBorder = hexToRgba(printableAccent, 0.22)

  const fontObj = FONT_OPTIONS.find((f) => f.id === design.font) || FONT_OPTIONS[0]
  const paper = PAPER_SIZES[design.paperSize === 'a4' ? 'a4' : 'letter']
  const currency = design.currency || 'USD'
  const showDecimals = design.showDecimals !== false
  const fmt = (val) => formatMoney(val, currency, showDecimals)

  const totals = calculateQuoteTotals(quote)
  const validUntil = formatReadableDate(addDaysToDate(quote.date, quote.validityDays))
  const showItemTax = quote.taxMode === 'item'
  const showItemDiscount = totals.hasItemDiscounts

  const isTechnical = template === 'technical'
  const isMinimal = template === 'minimal'
  const isModern = template === 'modern'
  const isClassic = template === 'classic'

  const renderLogo = () => {
    if (!design.logoDataUrl) return null
    return (
      <div className="mb-2.5 inline-flex items-center justify-center">
        <img
          src={design.logoDataUrl}
          alt={business.name || 'Logotipo'}
          className="h-12 w-auto max-h-14 max-w-[175px] object-contain block"
        />
      </div>
    )
  }

  const renderHeader = () => {
    // 1. MODERNA CON BANDA
    // Si el usuario subió un logo (o eligió un Fondo Logo), la banda superior usa exactamente `rawLogoBg`
    // garantizando contraste perfecto para logos blancos, negros, amarillos, rosas o de cualquier color.
    if (isModern) {
      const headerBg = design.logoDataUrl || hasCustomLogoBg ? rawLogoBg : primary
      const headerText = getContrastText(headerBg)
      const headerIsWhite = headerBg === '#FFFFFF' || headerBg === '#FFF'

      return (
        <div>
          {headerIsWhite && (
            <div className="h-2 w-full" style={{ backgroundColor: primary }} />
          )}
          <div
            data-testid="quote-logo-header"
            className={`px-10 py-8 flex items-start justify-between gap-6 ${
              headerIsWhite ? 'border-b border-slate-200' : ''
            }`}
            style={{ backgroundColor: headerBg, color: headerText }}
          >
            <div className="max-w-[58%]">
              {renderLogo()}
              <h1 className="text-xl font-bold tracking-tight leading-snug">
                {business.name || 'Nombre de tu Negocio'}
              </h1>
              <div className="mt-1.5 space-y-0.5 text-xs opacity-85 doc-body-text">
                {business.taxId && (
                  <p>
                    <span className="font-semibold">{business.taxIdLabel || 'ID Fiscal'}:</span>{' '}
                    {business.taxId}
                  </p>
                )}
                {(business.email || business.phone) && (
                  <p>{[business.email, business.phone].filter(Boolean).join(' · ')}</p>
                )}
                {business.address && <p>{business.address}</p>}
                {business.website && <p>{business.website}</p>}
              </div>
            </div>

            <div className="text-right shrink-0">
              <span
                className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-2"
                style={{
                  backgroundColor: headerIsWhite ? primary : secondary,
                  color: headerIsWhite ? primaryContrast : secondaryContrast,
                }}
              >
                {quote.documentType || 'COTIZACIÓN'}
              </span>
              <p className="text-2xl font-extrabold tracking-tight tabular-nums">
                {quote.folio || 'COT-001'}
              </p>
              <div className="mt-2 space-y-0.5 text-xs opacity-85 doc-body-text">
                <p>
                  <span className="opacity-75">Fecha:</span> {formatReadableDate(quote.date)}
                </p>
                <p>
                  <span className="opacity-75">Válida hasta:</span> {validUntil}
                </p>
              </div>
            </div>
          </div>
          <div className="h-1.5 w-full" style={{ backgroundColor: secondary }} />
        </div>
      )
    }

    // 2. MINIMALISTA
    // Si `logoBgColor` no es blanco (ej. logo blanco/amarillo/pastel o elección manual),
    // la cabecera adopta limpiamente `rawLogoBg` con texto auto-contrastado y el resto de la hoja sigue blanca.
    if (isMinimal) {
      return (
        <div
          data-testid="quote-logo-header"
          className={`px-10 pt-9 pb-6 flex items-start justify-between gap-6 border-b ${
            hasCustomLogoBg ? 'border-transparent' : 'border-slate-200'
          }`}
          style={{
            backgroundColor: hasCustomLogoBg ? rawLogoBg : '#FFFFFF',
            color: hasCustomLogoBg ? logoBgText : '#0F172A',
          }}
        >
          <div className="max-w-[58%]">
            {renderLogo()}
            <h1 className="text-xl font-bold tracking-tight">
              {business.name || 'Nombre de tu Negocio'}
            </h1>
            <div
              className="mt-1.5 space-y-0.5 text-xs doc-body-text"
              style={{ opacity: hasCustomLogoBg ? 0.85 : 0.65 }}
            >
              {business.taxId && (
                <p>
                  {business.taxIdLabel || 'ID Fiscal'}: {business.taxId}
                </p>
              )}
              {(business.email || business.phone) && (
                <p>{[business.email, business.phone].filter(Boolean).join(' · ')}</p>
              )}
              {business.address && <p>{business.address}</p>}
              {business.website && <p>{business.website}</p>}
            </div>
          </div>

          <div className="text-right shrink-0">
            <p
              className="text-xs font-bold uppercase tracking-[0.2em]"
              style={{
                color: hasCustomLogoBg
                  ? getRelativeLuminance(secondary) > 0.35 && logoBgIsDark
                    ? secondary
                    : logoBgText
                  : printableAccent,
              }}
            >
              {quote.documentType || 'COTIZACIÓN'}
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {quote.folio || 'COT-001'}
            </p>
            <div
              className="mt-2.5 space-y-0.5 text-xs doc-body-text"
              style={{ opacity: hasCustomLogoBg ? 0.85 : 0.65 }}
            >
              <p>Emisión: {formatReadableDate(quote.date)}</p>
              <p>Vigencia: {validUntil}</p>
            </div>
          </div>
        </div>
      )
    }

    // 3. TÉCNICA CON CUADRÍCULA
    // La celda izquierda del logotipo/emisor toma `rawLogoBg` con contraste automático,
    // manteniendo toda la matriz de metadatos y cuadrícula en blanco imprimible.
    if (isTechnical) {
      return (
        <div className="px-8 pt-8 pb-4">
          <div className="border border-slate-400">
            <div className="grid grid-cols-12 border-b border-slate-400">
              <div
                data-testid="quote-logo-header"
                className="col-span-7 p-4 border-r border-slate-400"
                style={{
                  backgroundColor: hasCustomLogoBg ? rawLogoBg : '#FFFFFF',
                  color: hasCustomLogoBg ? logoBgText : '#0F172A',
                }}
              >
                {renderLogo()}
                <h1 className="text-lg font-bold uppercase tracking-wide">
                  {business.name || 'Nombre de tu Negocio'}
                </h1>
                <div
                  className="mt-1 text-[11px] space-y-0.5 doc-body-text"
                  style={{ opacity: hasCustomLogoBg ? 0.88 : 0.72 }}
                >
                  {business.taxId && (
                    <p>
                      <strong>{business.taxIdLabel || 'ID Fiscal'}:</strong> {business.taxId}
                    </p>
                  )}
                  {(business.email || business.phone) && (
                    <p>{[business.email, business.phone].filter(Boolean).join(' | ')}</p>
                  )}
                  {business.address && <p>{business.address}</p>}
                </div>
              </div>
              <div className="col-span-5 flex flex-col bg-white text-slate-900">
                <div
                  className="px-4 py-2.5 text-center font-bold text-sm uppercase tracking-wider border-b border-slate-400"
                  style={{ backgroundColor: primary, color: primaryContrast }}
                >
                  {quote.documentType || 'COTIZACIÓN'}
                </div>
                <div className="grid grid-cols-2 text-[11px] flex-1 doc-body-text">
                  <div className="p-2 border-r border-b border-slate-300 bg-slate-50 font-semibold text-slate-600">
                    FOLIO
                  </div>
                  <div className="p-2 border-b border-slate-300 font-bold text-slate-900 text-right tabular-nums">
                    {quote.folio || 'COT-001'}
                  </div>
                  <div className="p-2 border-r border-b border-slate-300 bg-slate-50 font-semibold text-slate-600">
                    FECHA
                  </div>
                  <div className="p-2 border-b border-slate-300 text-slate-900 text-right">
                    {formatReadableDate(quote.date)}
                  </div>
                  <div className="p-2 border-r border-slate-300 bg-slate-50 font-semibold text-slate-600">
                    VIGENCIA
                  </div>
                  <div className="p-2 text-slate-900 text-right">{validUntil}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    }

    // 4. EJECUTIVA CLÁSICA (default)
    // Si `logoBgColor` no es blanco, la franja superior ejecutiva adopta `rawLogoBg` con texto contrastado;
    // si es blanco, luce el clásico encabezado limpio con barra superior en `primary`.
    return (
      <div>
        <div
          className="h-2.5 w-full"
          style={{ backgroundColor: hasCustomLogoBg ? secondary : primary }}
        />
        <div
          data-testid="quote-logo-header"
          className={`px-10 pt-8 pb-6 flex items-start justify-between gap-6 border-b-2 ${
            hasCustomLogoBg ? 'border-transparent' : 'border-slate-100'
          }`}
          style={{
            backgroundColor: hasCustomLogoBg ? rawLogoBg : '#FFFFFF',
            color: hasCustomLogoBg ? logoBgText : '#0F172A',
          }}
        >
          <div className="max-w-[58%]">
            {renderLogo()}
            <h1
              className="text-2xl font-bold tracking-tight"
              style={{ color: hasCustomLogoBg ? logoBgText : printableAccent }}
            >
              {business.name || 'Nombre de tu Negocio'}
            </h1>
            <div
              className="mt-1.5 space-y-0.5 text-xs doc-body-text"
              style={{ opacity: hasCustomLogoBg ? 0.88 : 0.75 }}
            >
              {business.taxId && (
                <p>
                  <span className="font-semibold">
                    {business.taxIdLabel || 'ID Fiscal'}:
                  </span>{' '}
                  {business.taxId}
                </p>
              )}
              {(business.email || business.phone) && (
                <p>{[business.email, business.phone].filter(Boolean).join(' · ')}</p>
              )}
              {business.address && <p>{business.address}</p>}
              {business.website && <p>{business.website}</p>}
            </div>
          </div>

          <div
            className="text-right px-5 py-3.5 rounded-lg border shrink-0"
            style={
              hasCustomLogoBg
                ? {
                    backgroundColor: logoBgIsDark
                      ? 'rgba(255,255,255,0.08)'
                      : 'rgba(15,23,42,0.05)',
                    borderColor: logoBgIsDark
                      ? 'rgba(255,255,255,0.18)'
                      : 'rgba(15,23,42,0.14)',
                    color: logoBgText,
                  }
                : {
                    backgroundColor: softPrimaryBg,
                    borderColor: softPrimaryBorder,
                    color: '#0F172A',
                  }
            }
          >
            <p
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: hasCustomLogoBg ? logoBgText : printableAccent }}
            >
              {quote.documentType || 'COTIZACIÓN'}
            </p>
            <p className="text-xl font-extrabold mt-0.5 tabular-nums">
              {quote.folio || 'COT-001'}
            </p>
            <div className="mt-2 space-y-0.5 text-[11px] doc-body-text opacity-85">
              <p>
                <strong>Fecha:</strong> {formatReadableDate(quote.date)}
              </p>
              <p>
                <strong>Válida hasta:</strong> {validUntil}
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const paddingX = isTechnical ? 'px-8' : 'px-10'

  return (
    <div
      ref={ref}
      className={`quote-paper bg-white text-slate-900 shadow-[0_12px_36px_rgba(15,23,42,0.1)] border border-slate-200/80 rounded-sm overflow-hidden flex flex-col justify-between ${fontObj.className}`}
      style={{
        width: `${paper.widthPx}px`,
        minHeight: `${paper.minHeightPx}px`,
      }}
    >
      <div>
        {renderHeader()}

        {/* Bloque Cliente y Proyecto (siempre sobre hoja blanca limpia para impresión) */}
        <div className={`${paddingX} pt-6 pb-5`}>
          <div
            className={`grid grid-cols-12 gap-5 ${
              isTechnical
                ? 'border border-slate-400 p-4 bg-slate-50/50'
                : isMinimal
                  ? 'pb-4 border-b border-slate-100'
                  : 'p-4 rounded-lg bg-slate-50 border border-slate-200/80'
            }`}
          >
            <div className="col-span-7">
              <p
                className="text-[10px] font-bold uppercase tracking-widest mb-1.5"
                style={{ color: printableAccent }}
              >
                Preparado para
              </p>
              <p className="text-sm font-bold text-slate-900">
                {quote.client?.name || 'Nombre del Cliente o Empresa'}
              </p>
              <div className="mt-1 space-y-0.5 text-xs text-slate-600 doc-body-text">
                {quote.client?.contactPerson && <p>Atención: {quote.client.contactPerson}</p>}
                {quote.client?.taxId && <p>ID Fiscal: {quote.client.taxId}</p>}
                {(quote.client?.email || quote.client?.phone) && (
                  <p>{[quote.client.email, quote.client.phone].filter(Boolean).join(' · ')}</p>
                )}
                {quote.client?.address && <p>{quote.client.address}</p>}
              </div>
            </div>

            <div className="col-span-5 flex flex-col justify-between border-l border-slate-200 pl-4">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-widest mb-1.5"
                  style={{ color: printableAccent }}
                >
                  Proyecto / Referencia
                </p>
                <p className="text-sm font-semibold text-slate-900 leading-snug">
                  {quote.projectTitle || 'Propuesta Comercial'}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 doc-body-text">
                <span>Moneda:</span>
                <span className="font-bold text-slate-800">{currency}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabla de Conceptos */}
        <div className={`${paddingX} pb-6`}>
          <table
            className={`w-full border-collapse text-xs doc-body-text ${
              isTechnical ? 'border border-slate-400' : ''
            }`}
          >
            <thead>
              <tr
                style={
                  isMinimal
                    ? { borderBottom: `2px solid ${printableAccent}`, color: '#0F172A' }
                    : { backgroundColor: primary, color: primaryContrast }
                }
              >
                <th
                  className={`py-2.5 px-3 text-left font-bold uppercase text-[10px] tracking-wider ${
                    isTechnical ? 'border border-slate-400' : ''
                  }`}
                >
                  Descripción
                </th>
                <th
                  className={`py-2.5 px-2.5 text-center font-bold uppercase text-[10px] tracking-wider w-20 ${
                    isTechnical ? 'border border-slate-400' : ''
                  }`}
                >
                  {quote.unitColumnLabel || 'Unidad'}
                </th>
                <th
                  className={`py-2.5 px-2.5 text-right font-bold uppercase text-[10px] tracking-wider w-14 ${
                    isTechnical ? 'border border-slate-400' : ''
                  }`}
                >
                  Cant.
                </th>
                <th
                  className={`py-2.5 px-2.5 text-right font-bold uppercase text-[10px] tracking-wider w-24 ${
                    isTechnical ? 'border border-slate-400' : ''
                  }`}
                >
                  Precio Unit.
                </th>
                {showItemDiscount && (
                  <th
                    className={`py-2.5 px-2 text-right font-bold uppercase text-[10px] tracking-wider w-16 ${
                      isTechnical ? 'border border-slate-400' : ''
                    }`}
                  >
                    Desc.
                  </th>
                )}
                {showItemTax && (
                  <th
                    className={`py-2.5 px-2 text-right font-bold uppercase text-[10px] tracking-wider w-16 ${
                      isTechnical ? 'border border-slate-400' : ''
                    }`}
                  >
                    Imp.
                  </th>
                )}
                <th
                  className={`py-2.5 px-3 text-right font-bold uppercase text-[10px] tracking-wider w-28 ${
                    isTechnical ? 'border border-slate-400' : ''
                  }`}
                >
                  Importe
                </th>
              </tr>
            </thead>
            <tbody>
              {totals.computedItems.map((item, idx) => {
                const isOpt = Boolean(item.isOptional)
                const striped = !isMinimal && !isOpt && idx % 2 === 1
                const rowBg = isOpt ? '#FFFBEB' : striped ? '#F8FAFC' : '#FFFFFF'
                const cellBorder = isTechnical
                  ? 'border border-slate-300'
                  : 'border-b border-slate-200/80'

                return (
                  <tr
                    key={item.id || idx}
                    className="pdf-avoid-break"
                    style={{ backgroundColor: rowBg }}
                  >
                    <td className={`py-3 px-3 align-top ${cellBorder}`}>
                      <div className="flex items-start gap-2.5">
                        {item.thumbnail && (
                          <img
                            src={item.thumbnail}
                            alt=""
                            className="w-10 h-10 rounded object-cover border border-slate-200 shrink-0 mt-0.5"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`font-semibold leading-snug ${
                                isOpt ? 'text-amber-900' : 'text-slate-900'
                              }`}
                            >
                              {item.description || 'Concepto sin descripción'}
                            </span>
                            {isOpt && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-amber-200/80 text-amber-900">
                                Opcional · No suma al total
                              </span>
                            )}
                          </div>
                          {item.details && (
                            <p className="mt-1 text-[11px] text-slate-500 leading-relaxed whitespace-pre-line">
                              {item.details}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className={`py-3 px-2.5 text-center text-slate-600 align-top ${cellBorder}`}>
                      {item.unit || '—'}
                    </td>
                    <td
                      className={`py-3 px-2.5 text-right font-medium text-slate-800 align-top tabular-nums ${cellBorder}`}
                    >
                      {item.quantity}
                    </td>
                    <td
                      className={`py-3 px-2.5 text-right text-slate-700 align-top whitespace-nowrap tabular-nums ${cellBorder}`}
                    >
                      {fmt(item.unitPrice)}
                    </td>
                    {showItemDiscount && (
                      <td
                        className={`py-3 px-2 text-right text-slate-600 align-top tabular-nums ${cellBorder}`}
                      >
                        {Number(item.discountPercent) > 0 ? `${item.discountPercent}%` : '—'}
                      </td>
                    )}
                    {showItemTax && (
                      <td
                        className={`py-3 px-2 text-right text-slate-600 align-top tabular-nums ${cellBorder}`}
                      >
                        {item.taxRate || 0}%
                      </td>
                    )}
                    <td
                      className={`py-3 px-3 text-right font-semibold align-top whitespace-nowrap tabular-nums ${cellBorder} ${
                        isOpt ? 'text-amber-800 italic' : 'text-slate-900'
                      }`}
                    >
                      {fmt(item.lineTotal)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Totales y nota de opcionales */}
          <div className="mt-5 flex items-start justify-between gap-6 pdf-avoid-break">
            <div className="flex-1 text-[11px] text-slate-500 doc-body-text">
              {totals.hasOptionalItems && (
                <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-amber-900">
                  <p className="font-semibold text-[11px]">Conceptos Opcionales / Extras</p>
                  <p className="mt-0.5 leading-relaxed">
                    Los conceptos marcados como <strong>Opcional</strong> suman{' '}
                    <strong>{fmt(totals.optionalSubtotal)}</strong> y se muestran como referencia;
                    no están sumados al total principal.
                  </p>
                </div>
              )}
            </div>

            <div className="w-72 shrink-0 text-xs doc-body-text">
              <div className="space-y-1.5 pb-2.5 border-b border-slate-200 tabular-nums">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-900">{fmt(totals.subtotal)}</span>
                </div>

                {totals.globalDiscountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>
                      Descuento{' '}
                      {quote.globalDiscountType === 'percent'
                        ? `(${quote.globalDiscountValue}%)`
                        : '(Fijo)'}
                    </span>
                    <span className="font-medium">-{fmt(totals.globalDiscountAmount)}</span>
                  </div>
                )}

                {totals.taxAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>
                      {quote.taxMode === 'global'
                        ? `${quote.globalTaxName || 'IVA'} (${quote.globalTaxRate}%)`
                        : 'Impuestos por concepto'}
                    </span>
                    <span className="font-medium text-slate-900">{fmt(totals.taxAmount)}</span>
                  </div>
                )}

                {totals.shippingAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Envío / Logística</span>
                    <span className="font-medium text-slate-900">{fmt(totals.shippingAmount)}</span>
                  </div>
                )}
              </div>

              <div
                className={`mt-2.5 px-3.5 py-2.5 flex items-center justify-between tabular-nums ${
                  isMinimal ? 'border-t-2 border-b-2' : 'rounded-md'
                }`}
                style={
                  isMinimal
                    ? { borderColor: printableAccent, color: '#0F172A' }
                    : { backgroundColor: primary, color: primaryContrast }
                }
              >
                <span className="font-bold uppercase tracking-wider text-[11px]">
                  Total ({currency})
                </span>
                <span className="text-base font-extrabold">{fmt(totals.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Secciones Condicionales (Toggles) */}
        {(quote.toggles?.showPaymentTerms ||
          quote.toggles?.showDeliveryTime ||
          quote.toggles?.showBankInfo ||
          quote.toggles?.showNotes) && (
          <div className={`${paddingX} pb-6 pdf-avoid-break`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200 text-[11px] doc-body-text">
              {quote.toggles?.showPaymentTerms && quote.paymentTerms && (
                <div>
                  <p
                    className="font-bold uppercase tracking-wider text-[10px] mb-1"
                    style={{ color: printableAccent }}
                  >
                    Condiciones de pago
                  </p>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                    {quote.paymentTerms}
                  </p>
                </div>
              )}

              {quote.toggles?.showDeliveryTime && quote.deliveryTime && (
                <div>
                  <p
                    className="font-bold uppercase tracking-wider text-[10px] mb-1"
                    style={{ color: printableAccent }}
                  >
                    Tiempo de entrega
                  </p>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                    {quote.deliveryTime}
                  </p>
                </div>
              )}

              {quote.toggles?.showBankInfo && quote.bankInfo && (
                <div className="md:col-span-2 p-3 rounded-md bg-slate-50 border border-slate-200/80">
                  <p
                    className="font-bold uppercase tracking-wider text-[10px] mb-1"
                    style={{ color: printableAccent }}
                  >
                    Datos bancarios para transferencia
                  </p>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                    {quote.bankInfo}
                  </p>
                </div>
              )}

              {quote.toggles?.showNotes && quote.notes && (
                <div className="md:col-span-2">
                  <p
                    className="font-bold uppercase tracking-wider text-[10px] mb-1"
                    style={{ color: printableAccent }}
                  >
                    Notas adicionales
                  </p>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                    {quote.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Pie y Bloque de Firma */}
      <div className={`${paddingX} pb-8 pt-2 pdf-avoid-break`}>
        {quote.toggles?.showSignature && (
          <div className="flex items-end justify-between gap-8 pt-4">
            <div className="w-56">
              <div className="h-16 flex items-end justify-start pb-1">
                {design.signatureDataUrl ? (
                  <img
                    src={design.signatureDataUrl}
                    alt="Firma autorizada"
                    className="max-h-14 max-w-[190px] object-contain"
                  />
                ) : (
                  <span className="text-[10px] italic text-slate-300">Espacio para firma</span>
                )}
              </div>
              <div className="border-t pt-1.5" style={{ borderColor: secondary }}>
                <p className="text-xs font-bold text-slate-800">
                  {design.signatureName || business.name || 'Firma Autorizada'}
                </p>
                {design.signatureRole && (
                  <p className="text-[10px] text-slate-500">{design.signatureRole}</p>
                )}
              </div>
            </div>

            <div className="w-56 text-right">
              <div className="h-16" />
              <div className="border-t border-slate-300 pt-1.5">
                <p className="text-xs font-bold text-slate-700">Aceptación del Cliente</p>
                <p className="text-[10px] text-slate-500">Nombre, firma y fecha</p>
              </div>
            </div>
          </div>
        )}

        {isClassic && (
          <div className="mt-6 h-1.5 w-full rounded-full" style={{ backgroundColor: secondary }} />
        )}
      </div>
    </div>
  )
})

export default QuoteDocument
