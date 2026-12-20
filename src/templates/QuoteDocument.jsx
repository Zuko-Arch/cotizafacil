import React, { forwardRef } from 'react'
import {
  addDaysToDate,
  calculateQuoteTotals,
  formatMoney,
  formatReadableDate,
} from '../utils/calculations'
import {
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
  const isDarkSurface = design.surfaceMode === 'dark'
  const logoTone = design.logoTone || 'none'

  const primaryLum = getRelativeLuminance(primary)
  const secondaryLum = getRelativeLuminance(secondary)

  // Acento seguro para títulos/etiquetas sobre la superficie activa (garantiza legibilidad siempre)
  const accentTextColor = isDarkSurface
    ? primaryLum >= 0.22
      ? primary
      : secondaryLum >= 0.25
        ? secondary
        : '#E4E4E7'
    : primaryLum <= 0.65
      ? primary
      : '#18181B'

  // Banda de color en plantillas con fondo de color (en modo oscuro, evita que se pierda con #18181B)
  const bandBg = isDarkSurface
    ? primaryLum >= 0.14
      ? primary
      : '#27272A'
    : primary
  const bandContrast = getContrastText(bandBg)

  // Para la plantilla "Moderna con Banda":
  // Si el usuario subió un logo NEGRO/OSCURO en fondo claro y el color primario también es oscuro,
  // usamos una cabecera clara sofisticada con borde inferior corporativo para que el logo negro
  // luzca natural y 100% visible (sin encajonarlo ni perderlo en negro sobre negro).
  const useLightModernHeader =
    !isDarkSurface && logoTone === 'dark' && primaryLum < 0.28

  const secondaryContrast = getContrastText(secondary)
  const softPrimaryBg = isDarkSurface
    ? 'rgba(255, 255, 255, 0.05)'
    : hexToRgba(primary, 0.07)
  const softPrimaryBorder = isDarkSurface
    ? 'rgba(255, 255, 255, 0.14)'
    : hexToRgba(primary, 0.22)

  // Tokens de superficie coherentes (Claro vs Oscuro)
  const surface = isDarkSurface
    ? {
        paperBg: '#18181B',
        cardBg: '#222226',
        stripeBg: '#1F1F23',
        optionalBg: 'rgba(245, 158, 11, 0.12)',
        optionalBorder: 'rgba(245, 158, 11, 0.35)',
        optionalText: '#FCD34D',
        textMain: '#FAFAFA',
        textBody: '#D4D4D8',
        textMuted: '#A1A1AA',
        border: '#3F3F46',
        borderStrong: '#52525B',
      }
    : {
        paperBg: '#FFFFFF',
        cardBg: '#F8FAFC',
        stripeBg: '#F8FAFC',
        optionalBg: '#FFFBEB',
        optionalBorder: '#FDE68A',
        optionalText: '#92400E',
        textMain: '#0F172A',
        textBody: '#334155',
        textMuted: '#64748B',
        border: '#E2E8F0',
        borderStrong: '#94A3B8',
      }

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

  /**
   * Renderizado inteligente del logotipo:
   * - Nunca encierra un logo blanco en una caja blanca.
   * - Solo usa un respaldo blanco sutil si un logo oscuro/cromático cae sobre un fondo oscuro intenso.
   */
  const renderLogo = (bgIsDark = false) => {
    if (!design.logoDataUrl) return null
    const needsLightBacking =
      bgIsDark && logoTone !== 'light' && !isDarkSurface
    return (
      <div
        className={`mb-2.5 inline-flex items-center justify-center rounded-md ${
          needsLightBacking ? 'bg-white/95 px-2 py-1.5 shadow-sm' : ''
        }`}
      >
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
    if (isModern) {
      const headerBg = useLightModernHeader ? '#F4F4F5' : bandBg
      const headerColor = useLightModernHeader ? '#18181B' : bandContrast
      const headerIsDark = getRelativeLuminance(headerBg) < 0.35

      return (
        <div>
          <div
            className="px-10 py-8 flex items-start justify-between gap-6"
            style={{ backgroundColor: headerBg, color: headerColor }}
          >
            <div className="max-w-[58%]">
              {renderLogo(headerIsDark)}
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
                  backgroundColor: useLightModernHeader ? primary : secondary,
                  color: useLightModernHeader ? getContrastText(primary) : secondaryContrast,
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
          <div
            className="h-1.5 w-full"
            style={{ backgroundColor: useLightModernHeader ? primary : secondary }}
          />
        </div>
      )
    }

    // 2. MINIMALISTA
    if (isMinimal) {
      return (
        <div
          className="px-10 pt-10 pb-6 flex items-start justify-between gap-6 border-b"
          style={{ borderColor: surface.border }}
        >
          <div className="max-w-[58%]">
            {renderLogo(isDarkSurface)}
            <h1
              className="text-xl font-bold tracking-tight"
              style={{ color: surface.textMain }}
            >
              {business.name || 'Nombre de tu Negocio'}
            </h1>
            <div
              className="mt-1.5 space-y-0.5 text-xs doc-body-text"
              style={{ color: surface.textMuted }}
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
              style={{ color: accentTextColor }}
            >
              {quote.documentType || 'COTIZACIÓN'}
            </p>
            <p
              className="mt-1 text-2xl font-semibold tabular-nums"
              style={{ color: surface.textMain }}
            >
              {quote.folio || 'COT-001'}
            </p>
            <div
              className="mt-2.5 space-y-0.5 text-xs doc-body-text"
              style={{ color: surface.textMuted }}
            >
              <p>Emisión: {formatReadableDate(quote.date)}</p>
              <p>Vigencia: {validUntil}</p>
            </div>
          </div>
        </div>
      )
    }

    // 3. TÉCNICA CON CUADRÍCULA
    if (isTechnical) {
      return (
        <div className="px-8 pt-8 pb-4">
          <div className="border" style={{ borderColor: surface.borderStrong }}>
            <div
              className="grid grid-cols-12 border-b"
              style={{ borderColor: surface.borderStrong }}
            >
              <div
                className="col-span-7 p-4 border-r"
                style={{ borderColor: surface.borderStrong }}
              >
                {renderLogo(isDarkSurface)}
                <h1
                  className="text-lg font-bold uppercase tracking-wide"
                  style={{ color: surface.textMain }}
                >
                  {business.name || 'Nombre de tu Negocio'}
                </h1>
                <div
                  className="mt-1 text-[11px] space-y-0.5 doc-body-text"
                  style={{ color: surface.textMuted }}
                >
                  {business.taxId && (
                    <p>
                      <strong style={{ color: surface.textBody }}>
                        {business.taxIdLabel || 'ID Fiscal'}:
                      </strong>{' '}
                      {business.taxId}
                    </p>
                  )}
                  {(business.email || business.phone) && (
                    <p>{[business.email, business.phone].filter(Boolean).join(' | ')}</p>
                  )}
                  {business.address && <p>{business.address}</p>}
                </div>
              </div>
              <div className="col-span-5 flex flex-col">
                <div
                  className="px-4 py-2.5 text-center font-bold text-sm uppercase tracking-wider border-b"
                  style={{
                    backgroundColor: bandBg,
                    color: bandContrast,
                    borderColor: surface.borderStrong,
                  }}
                >
                  {quote.documentType || 'COTIZACIÓN'}
                </div>
                <div className="grid grid-cols-2 text-[11px] flex-1 doc-body-text">
                  <div
                    className="p-2 border-r border-b font-semibold"
                    style={{
                      backgroundColor: surface.cardBg,
                      borderColor: surface.border,
                      color: surface.textMuted,
                    }}
                  >
                    FOLIO
                  </div>
                  <div
                    className="p-2 border-b font-bold text-right tabular-nums"
                    style={{ borderColor: surface.border, color: surface.textMain }}
                  >
                    {quote.folio || 'COT-001'}
                  </div>
                  <div
                    className="p-2 border-r border-b font-semibold"
                    style={{
                      backgroundColor: surface.cardBg,
                      borderColor: surface.border,
                      color: surface.textMuted,
                    }}
                  >
                    FECHA
                  </div>
                  <div
                    className="p-2 border-b text-right"
                    style={{ borderColor: surface.border, color: surface.textMain }}
                  >
                    {formatReadableDate(quote.date)}
                  </div>
                  <div
                    className="p-2 border-r font-semibold"
                    style={{
                      backgroundColor: surface.cardBg,
                      borderColor: surface.border,
                      color: surface.textMuted,
                    }}
                  >
                    VIGENCIA
                  </div>
                  <div className="p-2 text-right" style={{ color: surface.textMain }}>
                    {validUntil}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    }

    // 4. EJECUTIVA CLÁSICA (default)
    return (
      <div>
        <div
          className="h-2.5 w-full"
          style={{ backgroundColor: isDarkSurface ? secondary : primary }}
        />
        <div
          className="px-10 pt-8 pb-6 flex items-start justify-between gap-6 border-b-2"
          style={{ borderColor: surface.border }}
        >
          <div className="max-w-[58%]">
            {renderLogo(isDarkSurface)}
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: accentTextColor }}>
              {business.name || 'Nombre de tu Negocio'}
            </h1>
            <div
              className="mt-1.5 space-y-0.5 text-xs doc-body-text"
              style={{ color: surface.textBody }}
            >
              {business.taxId && (
                <p>
                  <span className="font-semibold" style={{ color: surface.textMain }}>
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
            style={{ backgroundColor: softPrimaryBg, borderColor: softPrimaryBorder }}
          >
            <p
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: accentTextColor }}
            >
              {quote.documentType || 'COTIZACIÓN'}
            </p>
            <p
              className="text-xl font-extrabold mt-0.5 tabular-nums"
              style={{ color: surface.textMain }}
            >
              {quote.folio || 'COT-001'}
            </p>
            <div
              className="mt-2 space-y-0.5 text-[11px] doc-body-text"
              style={{ color: surface.textMuted }}
            >
              <p>
                <strong style={{ color: surface.textBody }}>Fecha:</strong>{' '}
                {formatReadableDate(quote.date)}
              </p>
              <p>
                <strong style={{ color: surface.textBody }}>Válida hasta:</strong> {validUntil}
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
      className={`quote-paper shadow-[0_12px_36px_rgba(15,23,42,0.14)] border rounded-sm overflow-hidden flex flex-col justify-between ${fontObj.className}`}
      style={{
        width: `${paper.widthPx}px`,
        minHeight: `${paper.minHeightPx}px`,
        backgroundColor: surface.paperBg,
        color: surface.textMain,
        borderColor: surface.border,
      }}
    >
      <div>
        {renderHeader()}

        {/* Bloque Cliente y Proyecto */}
        <div className={`${paddingX} pt-6 pb-5`}>
          <div
            className={`grid grid-cols-12 gap-5 ${
              isTechnical
                ? 'border p-4'
                : isMinimal
                  ? 'pb-4 border-b'
                  : 'p-4 rounded-lg border'
            }`}
            style={{
              backgroundColor: isMinimal ? 'transparent' : surface.cardBg,
              borderColor: isTechnical ? surface.borderStrong : surface.border,
            }}
          >
            <div className="col-span-7">
              <p
                className="text-[10px] font-bold uppercase tracking-widest mb-1.5"
                style={{ color: accentTextColor }}
              >
                Preparado para
              </p>
              <p className="text-sm font-bold" style={{ color: surface.textMain }}>
                {quote.client?.name || 'Nombre del Cliente o Empresa'}
              </p>
              <div
                className="mt-1 space-y-0.5 text-xs doc-body-text"
                style={{ color: surface.textBody }}
              >
                {quote.client?.contactPerson && <p>Atención: {quote.client.contactPerson}</p>}
                {quote.client?.taxId && <p>ID Fiscal: {quote.client.taxId}</p>}
                {(quote.client?.email || quote.client?.phone) && (
                  <p>{[quote.client.email, quote.client.phone].filter(Boolean).join(' · ')}</p>
                )}
                {quote.client?.address && <p>{quote.client.address}</p>}
              </div>
            </div>

            <div
              className="col-span-5 flex flex-col justify-between border-l pl-4"
              style={{ borderColor: surface.border }}
            >
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-widest mb-1.5"
                  style={{ color: accentTextColor }}
                >
                  Proyecto / Referencia
                </p>
                <p
                  className="text-sm font-semibold leading-snug"
                  style={{ color: surface.textMain }}
                >
                  {quote.projectTitle || 'Propuesta Comercial'}
                </p>
              </div>
              <div
                className="mt-3 flex items-center justify-between text-[11px] doc-body-text"
                style={{ color: surface.textMuted }}
              >
                <span>Moneda:</span>
                <span className="font-bold" style={{ color: surface.textMain }}>
                  {currency}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabla de Conceptos */}
        <div className={`${paddingX} pb-6`}>
          <table
            className={`w-full border-collapse text-xs doc-body-text ${isTechnical ? 'border' : ''}`}
            style={{ borderColor: surface.borderStrong }}
          >
            <thead>
              <tr
                style={
                  isMinimal
                    ? {
                        borderBottom: `2px solid ${accentTextColor}`,
                        color: surface.textMain,
                      }
                    : { backgroundColor: bandBg, color: bandContrast }
                }
              >
                <th
                  className={`py-2.5 px-3 text-left font-bold uppercase text-[10px] tracking-wider ${
                    isTechnical ? 'border' : ''
                  }`}
                  style={isTechnical ? { borderColor: surface.borderStrong } : undefined}
                >
                  Descripción
                </th>
                <th
                  className={`py-2.5 px-2.5 text-center font-bold uppercase text-[10px] tracking-wider w-20 ${
                    isTechnical ? 'border' : ''
                  }`}
                  style={isTechnical ? { borderColor: surface.borderStrong } : undefined}
                >
                  {quote.unitColumnLabel || 'Unidad'}
                </th>
                <th
                  className={`py-2.5 px-2.5 text-right font-bold uppercase text-[10px] tracking-wider w-14 ${
                    isTechnical ? 'border' : ''
                  }`}
                  style={isTechnical ? { borderColor: surface.borderStrong } : undefined}
                >
                  Cant.
                </th>
                <th
                  className={`py-2.5 px-2.5 text-right font-bold uppercase text-[10px] tracking-wider w-24 ${
                    isTechnical ? 'border' : ''
                  }`}
                  style={isTechnical ? { borderColor: surface.borderStrong } : undefined}
                >
                  Precio Unit.
                </th>
                {showItemDiscount && (
                  <th
                    className={`py-2.5 px-2 text-right font-bold uppercase text-[10px] tracking-wider w-16 ${
                      isTechnical ? 'border' : ''
                    }`}
                    style={isTechnical ? { borderColor: surface.borderStrong } : undefined}
                  >
                    Desc.
                  </th>
                )}
                {showItemTax && (
                  <th
                    className={`py-2.5 px-2 text-right font-bold uppercase text-[10px] tracking-wider w-16 ${
                      isTechnical ? 'border' : ''
                    }`}
                    style={isTechnical ? { borderColor: surface.borderStrong } : undefined}
                  >
                    Imp.
                  </th>
                )}
                <th
                  className={`py-2.5 px-3 text-right font-bold uppercase text-[10px] tracking-wider w-28 ${
                    isTechnical ? 'border' : ''
                  }`}
                  style={isTechnical ? { borderColor: surface.borderStrong } : undefined}
                >
                  Importe
                </th>
              </tr>
            </thead>
            <tbody>
              {totals.computedItems.map((item, idx) => {
                const isOpt = Boolean(item.isOptional)
                const striped = !isMinimal && !isOpt && idx % 2 === 1
                const rowBg = isOpt
                  ? surface.optionalBg
                  : striped
                    ? surface.stripeBg
                    : surface.paperBg
                const cellBorderCls = isTechnical ? 'border' : 'border-b'

                return (
                  <tr
                    key={item.id || idx}
                    className="pdf-avoid-break"
                    style={{ backgroundColor: rowBg }}
                  >
                    <td
                      className={`py-3 px-3 align-top ${cellBorderCls}`}
                      style={{ borderColor: surface.border }}
                    >
                      <div className="flex items-start gap-2.5">
                        {item.thumbnail && (
                          <img
                            src={item.thumbnail}
                            alt=""
                            className="w-10 h-10 rounded object-cover border shrink-0 mt-0.5"
                            style={{ borderColor: surface.border }}
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="font-semibold leading-snug"
                              style={{ color: isOpt ? surface.optionalText : surface.textMain }}
                            >
                              {item.description || 'Concepto sin descripción'}
                            </span>
                            {isOpt && (
                              <span
                                className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide"
                                style={{
                                  backgroundColor: isDarkSurface
                                    ? 'rgba(245, 158, 11, 0.25)'
                                    : '#FDE68A',
                                  color: surface.optionalText,
                                }}
                              >
                                Opcional · No suma al total
                              </span>
                            )}
                          </div>
                          {item.details && (
                            <p
                              className="mt-1 text-[11px] leading-relaxed whitespace-pre-line"
                              style={{ color: surface.textMuted }}
                            >
                              {item.details}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td
                      className={`py-3 px-2.5 text-center align-top ${cellBorderCls}`}
                      style={{ borderColor: surface.border, color: surface.textBody }}
                    >
                      {item.unit || '—'}
                    </td>
                    <td
                      className={`py-3 px-2.5 text-right font-medium align-top tabular-nums ${cellBorderCls}`}
                      style={{ borderColor: surface.border, color: surface.textMain }}
                    >
                      {item.quantity}
                    </td>
                    <td
                      className={`py-3 px-2.5 text-right align-top whitespace-nowrap tabular-nums ${cellBorderCls}`}
                      style={{ borderColor: surface.border, color: surface.textBody }}
                    >
                      {fmt(item.unitPrice)}
                    </td>
                    {showItemDiscount && (
                      <td
                        className={`py-3 px-2 text-right align-top tabular-nums ${cellBorderCls}`}
                        style={{ borderColor: surface.border, color: surface.textMuted }}
                      >
                        {Number(item.discountPercent) > 0 ? `${item.discountPercent}%` : '—'}
                      </td>
                    )}
                    {showItemTax && (
                      <td
                        className={`py-3 px-2 text-right align-top tabular-nums ${cellBorderCls}`}
                        style={{ borderColor: surface.border, color: surface.textMuted }}
                      >
                        {item.taxRate || 0}%
                      </td>
                    )}
                    <td
                      className={`py-3 px-3 text-right font-semibold align-top whitespace-nowrap tabular-nums ${cellBorderCls} ${
                        isOpt ? 'italic' : ''
                      }`}
                      style={{
                        borderColor: surface.border,
                        color: isOpt ? surface.optionalText : surface.textMain,
                      }}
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
            <div className="flex-1 text-[11px] doc-body-text">
              {totals.hasOptionalItems && (
                <div
                  className="p-3 rounded-md border"
                  style={{
                    backgroundColor: surface.optionalBg,
                    borderColor: surface.optionalBorder,
                    color: surface.optionalText,
                  }}
                >
                  <p className="font-semibold text-[11px]">Conceptos Opcionales / Extras</p>
                  <p className="mt-0.5 leading-relaxed opacity-90">
                    Los conceptos marcados como <strong>Opcional</strong> suman{' '}
                    <strong>{fmt(totals.optionalSubtotal)}</strong> y se muestran como referencia;
                    no están sumados al total principal.
                  </p>
                </div>
              )}
            </div>

            <div className="w-72 shrink-0 text-xs doc-body-text">
              <div
                className="space-y-1.5 pb-2.5 border-b tabular-nums"
                style={{ borderColor: surface.border }}
              >
                <div className="flex justify-between" style={{ color: surface.textMuted }}>
                  <span>Subtotal</span>
                  <span className="font-medium" style={{ color: surface.textMain }}>
                    {fmt(totals.subtotal)}
                  </span>
                </div>

                {totals.globalDiscountAmount > 0 && (
                  <div className="flex justify-between text-emerald-500">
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
                  <div className="flex justify-between" style={{ color: surface.textMuted }}>
                    <span>
                      {quote.taxMode === 'global'
                        ? `${quote.globalTaxName || 'IVA'} (${quote.globalTaxRate}%)`
                        : 'Impuestos por concepto'}
                    </span>
                    <span className="font-medium" style={{ color: surface.textMain }}>
                      {fmt(totals.taxAmount)}
                    </span>
                  </div>
                )}

                {totals.shippingAmount > 0 && (
                  <div className="flex justify-between" style={{ color: surface.textMuted }}>
                    <span>Envío / Logística</span>
                    <span className="font-medium" style={{ color: surface.textMain }}>
                      {fmt(totals.shippingAmount)}
                    </span>
                  </div>
                )}
              </div>

              <div
                className={`mt-2.5 px-3.5 py-2.5 flex items-center justify-between tabular-nums ${
                  isMinimal ? 'border-t-2 border-b-2' : 'rounded-md'
                }`}
                style={
                  isMinimal
                    ? { borderColor: accentTextColor, color: surface.textMain }
                    : { backgroundColor: bandBg, color: bandContrast }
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
            <div
              className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t text-[11px] doc-body-text"
              style={{ borderColor: surface.border }}
            >
              {quote.toggles?.showPaymentTerms && quote.paymentTerms && (
                <div>
                  <p
                    className="font-bold uppercase tracking-wider text-[10px] mb-1"
                    style={{ color: accentTextColor }}
                  >
                    Condiciones de pago
                  </p>
                  <p
                    className="leading-relaxed whitespace-pre-line"
                    style={{ color: surface.textBody }}
                  >
                    {quote.paymentTerms}
                  </p>
                </div>
              )}

              {quote.toggles?.showDeliveryTime && quote.deliveryTime && (
                <div>
                  <p
                    className="font-bold uppercase tracking-wider text-[10px] mb-1"
                    style={{ color: accentTextColor }}
                  >
                    Tiempo de entrega
                  </p>
                  <p
                    className="leading-relaxed whitespace-pre-line"
                    style={{ color: surface.textBody }}
                  >
                    {quote.deliveryTime}
                  </p>
                </div>
              )}

              {quote.toggles?.showBankInfo && quote.bankInfo && (
                <div
                  className="md:col-span-2 p-3 rounded-md border"
                  style={{
                    backgroundColor: surface.cardBg,
                    borderColor: surface.border,
                  }}
                >
                  <p
                    className="font-bold uppercase tracking-wider text-[10px] mb-1"
                    style={{ color: accentTextColor }}
                  >
                    Datos bancarios para transferencia
                  </p>
                  <p
                    className="leading-relaxed whitespace-pre-line"
                    style={{ color: surface.textBody }}
                  >
                    {quote.bankInfo}
                  </p>
                </div>
              )}

              {quote.toggles?.showNotes && quote.notes && (
                <div className="md:col-span-2">
                  <p
                    className="font-bold uppercase tracking-wider text-[10px] mb-1"
                    style={{ color: accentTextColor }}
                  >
                    Notas adicionales
                  </p>
                  <p
                    className="leading-relaxed whitespace-pre-line"
                    style={{ color: surface.textBody }}
                  >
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
              <div className="h-16 flex items-end justify-start pb-1.5">
                {design.signatureDataUrl ? (
                  <div
                    className={
                      isDarkSurface
                        ? 'bg-white/95 rounded px-2.5 py-1 inline-flex items-center'
                        : 'inline-flex items-center'
                    }
                  >
                    <img
                      src={design.signatureDataUrl}
                      alt="Firma autorizada"
                      className="max-h-12 max-w-[180px] object-contain"
                    />
                  </div>
                ) : (
                  <span
                    className="text-[10px] italic"
                    style={{ color: surface.textMuted, opacity: 0.5 }}
                  >
                    Espacio para firma
                  </span>
                )}
              </div>
              <div
                className="border-t pt-1.5"
                style={{ borderColor: isDarkSurface ? surface.borderStrong : secondary }}
              >
                <p className="text-xs font-bold" style={{ color: surface.textMain }}>
                  {design.signatureName || business.name || 'Firma Autorizada'}
                </p>
                {design.signatureRole && (
                  <p className="text-[10px]" style={{ color: surface.textMuted }}>
                    {design.signatureRole}
                  </p>
                )}
              </div>
            </div>

            <div className="w-56 text-right">
              <div className="h-16" />
              <div className="border-t pt-1.5" style={{ borderColor: surface.borderStrong }}>
                <p className="text-xs font-bold" style={{ color: surface.textBody }}>
                  Aceptación del Cliente
                </p>
                <p className="text-[10px]" style={{ color: surface.textMuted }}>
                  Nombre, firma y fecha
                </p>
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
