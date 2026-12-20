/**
 * Motor profesional de análisis de color y contraste para logotipos (v3.0):
 * - Normaliza SVGs con viewBox (Adobe Illustrator / Figma) para renderizado fiable en <canvas> e <img>.
 * - Detecta y excluye fondos sólidos rectangulares en archivos JPG/PNG opacos.
 * - Extrae una paleta real del logotipo de hasta 5 colores distintos (`palette`, máx. 5).
 * - Calcula el contraste WCAG 2.1 real de los colores del logo contra blanco (#FFFFFF) y recomienda
 *   automáticamente el fondo más profesional para la zona del logotipo (manteniendo la hoja imprimible clara):
 *     * Blanco / Muy claro          -> Fondo Carbón Profundo (#18181B)
 *     * Negro / Oscuro              -> Fondo Blanco Limpio (#FFFFFF)
 *     * Amarillo / Dorado / Lima    -> Fondo Azul Noche (#0F172A)
 *     * Rosa claro / Pastel         -> Fondo Ciruela Oscuro (#23111E)
 *     * Celeste / Menta / Lila claro -> Fondo Oscuro Armónico derivado del mismo matiz
 *     * Colores intensos/medios     -> Fondo Blanco Limpio (#FFFFFF) para evitar choque cromático
 */

export function rgbToHex(r, g, b) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)))
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  )
}

export function hexToRgb(hex) {
  if (!hex || typeof hex !== 'string') return { r: 39, g: 39, b: 42 }
  const clean = hex.replace('#', '').trim()
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6)
  const num = parseInt(full, 16)
  if (Number.isNaN(num)) return { r: 39, g: 39, b: 42 }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  }
}

export function hexToRgba(hex, alpha = 0.1) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function rgbLuminance(r, g, b) {
  const toLinear = (channel) => {
    const sRGB = channel / 255
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

/**
 * Luminancia relativa según WCAG 2.1 (0 = negro, 1 = blanco)
 */
export function getRelativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex)
  return rgbLuminance(r, g, b)
}

/**
 * Ratio de contraste WCAG 2.1 entre dos colores hex (1.0 a 21.0)
 */
export function getContrastRatio(hex1, hex2) {
  const l1 = getRelativeLuminance(hex1)
  const l2 = getRelativeLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Devuelve #FFFFFF o #1E293B garantizando máximo contraste legible sobre `bgHex`.
 */
export function getContrastText(bgHex) {
  const contrastWithWhite = getContrastRatio(bgHex, '#FFFFFF')
  const contrastWithCharcoal = getContrastRatio(bgHex, '#1E293B')
  return contrastWithWhite >= contrastWithCharcoal ? '#FFFFFF' : '#1E293B'
}

/**
 * Convierte RGB (0-255) a HSL (h: 0-360, s: 0-1, l: 0-1)
 */
export function rgbToHsl(r, g, b) {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return { h: 0, s: 0, l }
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60
  else if (max === gn) h = ((bn - rn) / d + 2) * 60
  else h = ((rn - gn) / d + 4) * 60
  return { h, s, l }
}

/**
 * Convierte HSL (h: 0-360, s: 0-1, l: 0-1) a Hex
 */
export function hslToHex(h, s, l) {
  const hue = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = l - c / 2
  let r = 0
  let g = 0
  let b = 0
  if (hue < 60) [r, g, b] = [c, x, 0]
  else if (hue < 120) [r, g, b] = [x, c, 0]
  else if (hue < 180) [r, g, b] = [0, c, x]
  else if (hue < 240) [r, g, b] = [0, x, c]
  else if (hue < 300) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255)
}

/**
 * Distancia perceptual ponderada en RGB (redmean approximation)
 */
export function colorDistance(c1, c2) {
  const rMean = (c1.r + c2.r) / 2
  const dr = c1.r - c2.r
  const dg = c1.g - c2.g
  const db = c1.b - c2.b
  return Math.sqrt(
    (2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db
  )
}

/**
 * Genera un color secundario armónico cuando el logo tiene un solo tono.
 */
function deriveHarmoniousSecondary(hex) {
  const { r, g, b } = hexToRgb(hex)
  const lum = rgbLuminance(r, g, b)
  if (lum < 0.25) {
    return rgbToHex(r + (255 - r) * 0.36, g + (255 - g) * 0.36, b + (255 - b) * 0.36)
  }
  return rgbToHex(r * 0.68, g * 0.68, b * 0.68)
}

/**
 * Asegura que un color sea legible sobre hoja blanca (#FFFFFF) para títulos/tablas.
 * Si es demasiado claro (ej. amarillo o rosa pastel), lo oscurece preservando el matiz.
 */
export function ensurePrintableAccent(hex) {
  if (getContrastRatio(hex, '#FFFFFF') >= 3.8) return hex
  const { r, g, b } = hexToRgb(hex)
  const { h, s } = rgbToHsl(r, g, b)
  // Amarillo/lima oscurecido tiende a oliva; usar carbón/azul noche profesional para texto
  if (h >= 42 && h <= 88) {
    return '#0F172A'
  }
  return hslToHex(h, Math.min(0.75, Math.max(0.28, s)), 0.26)
}

/**
 * Asegura que un DataURL SVG tenga atributos width/height explícitos basados en viewBox
 * para que `<canvas>` y `<img>` dentro de contenedores flex lo rendericen con tamaño real.
 */
export function normalizeSvgDataUrl(dataUrl) {
  if (!dataUrl || !dataUrl.startsWith('data:image/svg+xml')) return dataUrl
  try {
    let svgText = ''
    if (dataUrl.includes(';base64,')) {
      const b64 = dataUrl.split(',')[1] || ''
      const binary = atob(b64)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
      svgText = new TextDecoder('utf-8').decode(bytes)
    } else {
      svgText = decodeURIComponent(dataUrl.split(',')[1] || '')
    }

    const svgTagMatch = svgText.match(/<svg\b[^>]*>/i)
    if (!svgTagMatch) return dataUrl

    const tag = svgTagMatch[0]
    const hasW = /\bwidth\s*=/i.test(tag)
    const hasH = /\bheight\s*=/i.test(tag)
    if (hasW && hasH) return dataUrl

    let w = 400
    let h = 200
    const vbMatch = tag.match(
      /viewBox\s*=\s*["']\s*([-\d.]+)[,\s]+([-\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)\s*["']/i
    )
    if (vbMatch) {
      const vbW = parseFloat(vbMatch[3]) || 400
      const vbH = parseFloat(vbMatch[4]) || 200
      const scale = 400 / Math.max(vbW, vbH, 1)
      w = Math.max(32, Math.round(vbW * scale))
      h = Math.max(32, Math.round(vbH * scale))
    }

    const patchedTag = tag.replace(/<svg\b/i, `<svg width="${w}" height="${h}"`)
    const patchedSvg = svgText.replace(tag, patchedTag)
    const encoded = btoa(unescape(encodeURIComponent(patchedSvg)))
    return `data:image/svg+xml;base64,${encoded}`
  } catch {
    return dataUrl
  }
}

/**
 * Detecta si la imagen tiene un fondo rectangular sólido (típico en JPG o PNG sin transparencia).
 */
export function detectOpaqueCornerBackground(data, w, h) {
  const sampleCoords = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1],
    [Math.floor(w / 2), 0],
    [Math.floor(w / 2), h - 1],
  ]

  const opaqueSamples = []
  for (const [x, y] of sampleCoords) {
    const idx = (y * w + x) * 4
    const a = data[idx + 3]
    if (a >= 220) {
      opaqueSamples.push({ r: data[idx], g: data[idx + 1], b: data[idx + 2] })
    }
  }

  if (opaqueSamples.length < 4) return null

  const ref = opaqueSamples[0]
  const matching = opaqueSamples.filter((s) => colorDistance(ref, s) < 28)
  if (matching.length >= 4) {
    return ref
  }
  return null
}

/**
 * Motor puro de análisis sobre un buffer RGBA (testeable tanto en navegador como en Node.js).
 * Devuelve:
 * - primary: color principal recomendado para acentos/tablas sobre hoja blanca
 * - secondary: color secundario recomendado
 * - logoBgColor: color de fondo recomendado para la zona del logotipo/cabecera
 * - logoTone: 'light' | 'dark' | 'color'
 * - palette: hasta 5 colores reales extraídos del logotipo
 * - recommendation: explicación clara y profesional en español
 */
export function analyzeLogoPixels(data, w, h) {
  const fallback = {
    primary: '#27272A',
    secondary: '#73020C',
    logoBgColor: '#FFFFFF',
    logoTone: 'color',
    palette: [],
    recommendation: 'Fondo blanco limpio recomendado para máxima claridad e impresión.',
  }

  const solidBg = detectOpaqueCornerBackground(data, w, h)
  const solidBgHex = solidBg ? rgbToHex(solidBg.r, solidBg.g, solidBg.b) : null

  let totalFgPixels = 0
  let lumSum = 0
  let lightPixels = 0
  let darkPixels = 0
  let chromaticPixels = 0

  const allBuckets = new Map()
  const chromaticBuckets = new Map()

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const a = data[i + 3]

    if (a < 110) continue

    if (solidBg && colorDistance({ r, g, b }, solidBg) < 28) {
      continue
    }

    totalFgPixels += 1
    const lum = rgbLuminance(r, g, b)
    lumSum += lum

    if (lum >= 0.72) lightPixels += 1
    if (lum <= 0.22) darkPixels += 1

    const qr = Math.round(r / 16) * 16
    const qg = Math.round(g / 16) * 16
    const qb = Math.round(b / 16) * 16
    const key = `${qr},${qg},${qb}`

    const { s, l } = rgbToHsl(r, g, b)
    const isChromatic = s >= 0.16 && l >= 0.08 && l <= 0.93

    const existingAll = allBuckets.get(key)
    if (existingAll) {
      existingAll.pixels += 1
      existingAll.rSum += r
      existingAll.gSum += g
      existingAll.bSum += b
      existingAll.weight += isChromatic ? 1 + s * 1.6 : 1
    } else {
      allBuckets.set(key, {
        pixels: 1,
        rSum: r,
        gSum: g,
        bSum: b,
        weight: isChromatic ? 1 + s * 1.6 : 1,
      })
    }

    if (isChromatic) {
      chromaticPixels += 1
      const existingChr = chromaticBuckets.get(key)
      if (existingChr) {
        existingChr.pixels += 1
        existingChr.rSum += r
        existingChr.gSum += g
        existingChr.bSum += b
        existingChr.weight += 1 + s * 1.8
      } else {
        chromaticBuckets.set(key, {
          pixels: 1,
          rSum: r,
          gSum: g,
          bSum: b,
          weight: 1 + s * 1.8,
        })
      }
    }
  }

  // Imagen sólida sin detalle diferenciado
  if (totalFgPixels === 0 && solidBg) {
    const bgLum = rgbLuminance(solidBg.r, solidBg.g, solidBg.b)
    if (bgLum >= 0.72) {
      return {
        primary: '#18181B',
        secondary: '#52525B',
        logoBgColor: '#18181B',
        logoTone: 'light',
        palette: ['#FFFFFF', '#18181B'],
        recommendation:
          'Logo blanco/claro detectado · Fondo de cabecera oscuro (#18181B) para alto contraste sobre hoja blanca.',
      }
    }
    if (bgLum <= 0.22) {
      return {
        primary: '#18181B',
        secondary: '#52525B',
        logoBgColor: '#FFFFFF',
        logoTone: 'dark',
        palette: [solidBgHex],
        recommendation:
          'Logo oscuro detectado · Fondo blanco limpio (#FFFFFF) para nitidez y ahorro de tinta.',
      }
    }
    return {
      primary: ensurePrintableAccent(solidBgHex),
      secondary: solidBgHex,
      logoBgColor: getContrastRatio(solidBgHex, '#FFFFFF') < 3.5 ? '#18181B' : '#FFFFFF',
      logoTone: 'color',
      palette: [solidBgHex],
      recommendation: 'Color principal extraído del logotipo con contraste ajustado para impresión.',
    }
  }

  if (totalFgPixels === 0) return fallback

  // Construir paleta real del logo (máximo 5 colores distintos con presencia real)
  const minClusterPixels = Math.max(2, totalFgPixels * 0.008)
  const rankedAll = Array.from(allBuckets.values())
    .filter((b) => b.pixels >= minClusterPixels)
    .map((b) => ({
      r: Math.round(b.rSum / b.pixels),
      g: Math.round(b.gSum / b.pixels),
      b: Math.round(b.bSum / b.pixels),
      pixels: b.pixels,
      score: b.weight,
    }))
    .sort((a, b) => b.score - a.score)

  const paletteRgb = []
  for (const cand of rankedAll) {
    if (paletteRgb.length >= 5) break
    if (paletteRgb.every((picked) => colorDistance(picked, cand) >= 52)) {
      paletteRgb.push(cand)
    }
  }
  const extractedPalette = paletteRgb.map((c) => rgbToHex(c.r, c.g, c.b))
  // Si el archivo JPG tenía fondo sólido de color (no blanco puro), incluirlo si hay espacio
  if (
    solidBg &&
    solidBgHex &&
    extractedPalette.length < 5 &&
    paletteRgb.every((p) => colorDistance(p, solidBg) >= 52)
  ) {
    extractedPalette.push(solidBgHex)
  }

  const avgLum = lumSum / totalFgPixels
  const lightRatio = lightPixels / totalFgPixels
  const darkRatio = darkPixels / totalFgPixels
  const chromaticRatio = chromaticPixels / totalFgPixels

  // CASO 1: Logo Blanco / Muy claro monocromático
  if (chromaticRatio < 0.14 && (avgLum >= 0.68 || lightRatio >= 0.6)) {
    return {
      primary: '#18181B',
      secondary: '#52525B',
      logoBgColor: '#18181B',
      logoTone: 'light',
      palette: extractedPalette.length > 0 ? extractedPalette : ['#FFFFFF'],
      recommendation:
        'Logo blanco/claro detectado · Cabecera en Carbón Profundo (#18181B) para máximo contraste manteniendo la hoja blanca para impresión.',
    }
  }

  // CASO 2: Logo Negro / Oscuro monocromático
  if (chromaticRatio < 0.14 && (avgLum <= 0.32 || darkRatio >= 0.6)) {
    return {
      primary: '#18181B',
      secondary: '#52525B',
      logoBgColor: '#FFFFFF',
      logoTone: 'dark',
      palette: extractedPalette.length > 0 ? extractedPalette : ['#18181B'],
      recommendation:
        'Logo negro/oscuro detectado · Fondo de logotipo blanco limpio (#FFFFFF) con contraste 21:1, ideal para impresión.',
    }
  }

  // CASO 3: Logo Cromático (amarillo, rosa, azul, verde, rojo, multicolor, etc.)
  const sortedChromatic = Array.from(chromaticBuckets.values())
    .filter((b) => b.pixels >= Math.max(2, totalFgPixels * 0.004))
    .map((bucket) => ({
      r: Math.round(bucket.rSum / bucket.pixels),
      g: Math.round(bucket.gSum / bucket.pixels),
      b: Math.round(bucket.bSum / bucket.pixels),
      pixels: bucket.pixels,
      score: bucket.weight,
    }))
    .sort((a, b) => b.score - a.score)

  if (sortedChromatic.length === 0) {
    const dominantHex = extractedPalette[0] || '#27272A'
    const needsDarkBg = getContrastRatio(dominantHex, '#FFFFFF') < 3.2
    return {
      primary: needsDarkBg ? '#27272A' : dominantHex,
      secondary: deriveHarmoniousSecondary(needsDarkBg ? '#27272A' : dominantHex),
      logoBgColor: needsDarkBg ? '#18181B' : '#FFFFFF',
      logoTone: needsDarkBg ? 'light' : 'dark',
      palette: extractedPalette,
      recommendation: needsDarkBg
        ? 'Logo en tono gris claro detectado · Fondo de cabecera oscuro (#18181B) para mantener nitidez.'
        : 'Logo neutro detectado · Fondo blanco limpio (#FFFFFF) para una presentación ejecutiva.',
    }
  }

  // Promedio del clúster cromático dominante
  const winner = sortedChromatic[0]
  const primaryCluster = sortedChromatic.filter((c) => colorDistance(winner, c) < 42)
  const clusterPx = primaryCluster.reduce((s, c) => s + c.pixels, 0)
  const domRgb = {
    r: Math.round(primaryCluster.reduce((s, c) => s + c.r * c.pixels, 0) / clusterPx),
    g: Math.round(primaryCluster.reduce((s, c) => s + c.g * c.pixels, 0) / clusterPx),
    b: Math.round(primaryCluster.reduce((s, c) => s + c.b * c.pixels, 0) / clusterPx),
  }
  const domHex = rgbToHex(domRgb.r, domRgb.g, domRgb.b)
  const domHsl = rgbToHsl(domRgb.r, domRgb.g, domRgb.b)

  const secondaryCandidate = sortedChromatic.find((c) => colorDistance(domRgb, c) >= 75)
  const secHex = secondaryCandidate
    ? rgbToHex(secondaryCandidate.r, secondaryCandidate.g, secondaryCandidate.b)
    : deriveHarmoniousSecondary(domHex)

  const contrastOnWhite = getContrastRatio(domHex, '#FFFFFF')
  const hasWhiteLettering = lightRatio >= 0.45 && !solidBg

  // Subcaso 3A: Logo con letras blancas combinadas con ícono de color
  if (hasWhiteLettering) {
    const deepBg = hslToHex(domHsl.h, Math.min(0.45, domHsl.s), 0.13)
    return {
      primary: ensurePrintableAccent(domHex),
      secondary: secHex,
      logoBgColor: getContrastRatio('#FFFFFF', deepBg) >= 8 ? deepBg : '#18181B',
      logoTone: 'light',
      palette: extractedPalette,
      recommendation:
        'Logo con elementos blancos y color detectado · Fondo oscuro armónico en la cabecera para que todo el logotipo sea legible sobre hoja blanca.',
    }
  }

  // Subcaso 3B: Logo Amarillo / Dorado / Lima claro (bajo contraste sobre blanco)
  if (domHsl.h >= 38 && domHsl.h <= 95 && contrastOnWhite < 3.5) {
    const logoBg = '#0F172A' // Azul Noche Profundo: contraste >10:1 y estética premium con amarillo/dorado
    return {
      primary: '#0F172A',
      secondary: domHex,
      logoBgColor: logoBg,
      logoTone: 'light',
      palette: extractedPalette,
      recommendation: `Logo amarillo/dorado (${domHex}) detectado · Cabecera en Azul Noche (#0F172A) para alto contraste y acentos dorados legibles.`,
    }
  }

  // Subcaso 3C: Logo Rosa claro / Pastel (bajo contraste sobre blanco)
  if ((domHsl.h >= 295 || domHsl.h <= 18) && contrastOnWhite < 3.4) {
    const logoBg = '#23111E' // Ciruela oscuro sofisticado
    const printablePrimary = hslToHex(domHsl.h, Math.min(0.65, domHsl.s), 0.28)
    return {
      primary: printablePrimary,
      secondary: domHex,
      logoBgColor: logoBg,
      logoTone: 'light',
      palette: extractedPalette,
      recommendation: `Logo rosa/pastel (${domHex}) detectado · Cabecera en Ciruela Oscuro (#23111E) para que resalte con elegancia sobre hoja clara.`,
    }
  }

  // Subcaso 3D: Cualquier otro tono claro/pastel (celeste, menta, lila, turquesa claro) con bajo contraste sobre blanco
  if (contrastOnWhite < 3.4) {
    const deepHarmoniousBg = hslToHex(domHsl.h, Math.min(0.48, Math.max(0.2, domHsl.s)), 0.13)
    const printablePrimary = ensurePrintableAccent(domHex)
    return {
      primary: printablePrimary,
      secondary: domHex,
      logoBgColor: deepHarmoniousBg,
      logoTone: 'light',
      palette: extractedPalette,
      recommendation: `Tono claro (${domHex}) detectado · Fondo oscuro armónico (${deepHarmoniousBg}) en la zona del logo para asegurar una lectura nítida sobre hoja clara.`,
    }
  }

  // Subcaso 3E: Logo de color intenso o medio-oscuro (rojo, azul, verde, rosa fuerte, morado, vino)
  // -> Contraste excelente directamente sobre fondo blanco limpio (#FFFFFF)
  const logoBg = solidBg && getContrastRatio(domHex, solidBgHex) >= 4.5 ? solidBgHex : '#FFFFFF'
  return {
    primary: domHex,
    secondary: secHex,
    logoBgColor: logoBg,
    logoTone: 'color',
    palette: extractedPalette,
    recommendation: `Paleta corporativa extraída (${domHex}) · Fondo de logotipo blanco limpio (${logoBg}) para evitar que el logo se pierda con el color de marca.`,
  }
}

/**
 * Carga una imagen DataURL en un <canvas> oculto y ejecuta `analyzeLogoPixels`.
 */
export function extractColorsFromDataUrl(dataUrl) {
  return new Promise((resolve) => {
    const fallback = {
      primary: '#27272A',
      secondary: '#73020C',
      logoBgColor: '#FFFFFF',
      logoTone: 'color',
      palette: [],
      recommendation: 'Fondo blanco limpio recomendado para impresión.',
    }
    if (!dataUrl || typeof document === 'undefined') {
      resolve(fallback)
      return
    }

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const maxDim = 128
        const natW = img.naturalWidth || img.width || 240
        const natH = img.naturalHeight || img.height || 120
        const scale = Math.min(1, maxDim / Math.max(natW, natH, 1))
        const w = Math.max(16, Math.round(natW * scale))
        const h = Math.max(16, Math.round(natH * scale))
        canvas.width = w
        canvas.height = h

        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) {
          resolve(fallback)
          return
        }
        ctx.clearRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)

        const { data } = ctx.getImageData(0, 0, w, h)
        resolve(analyzeLogoPixels(data, w, h))
      } catch {
        resolve(fallback)
      }
    }
    img.onerror = () => resolve(fallback)
    img.src = normalizeSvgDataUrl(dataUrl)
  })
}

/**
 * Convierte cualquier imagen DataURL (incluyendo SVG o WEBP) a PNG Base64 + dimensiones
 * para garantizar compatibilidad total con Word (.docx) y Excel (.xlsx).
 */
export function rasterizeDataUrlToPng(dataUrl, maxWidth = 420) {
  return new Promise((resolve) => {
    if (!dataUrl || typeof document === 'undefined') {
      resolve(null)
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const naturalW = img.naturalWidth || img.width || 240
        const naturalH = img.naturalHeight || img.height || 100
        const scale = Math.min(1, maxWidth / Math.max(naturalW, 1))
        const width = Math.max(1, Math.round(naturalW * scale))
        const height = Math.max(1, Math.round(naturalH * scale))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(null)
          return
        }
        ctx.clearRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)
        const pngDataUrl = canvas.toDataURL('image/png')
        resolve({ pngDataUrl, width, height })
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = normalizeSvgDataUrl(dataUrl)
  })
}
