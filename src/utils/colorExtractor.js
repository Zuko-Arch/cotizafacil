/**
 * Utilidades de color corporativo (v2.1):
 * - Soporte robusto para PNG, JPG, WEBP y SVG (incluyendo SVGs solo con viewBox).
 * - Detección automática de fondo sólido en imágenes opacas (JPG/PNG sin transparencia).
 * - Clasificación inteligente del tono del logo:
 *     - 'light' (logo blanco / muy claro) -> sugiere tema oscuro coherente
 *     - 'dark'  (logo negro / muy oscuro) -> sugiere fondo claro coherente
 *     - 'color' (logo cromático)          -> extrae color primario y secundario reales
 * - Cálculo de luminancia relativa WCAG 2.1 para contraste automático.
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

function rgbLuminance(r, g, b) {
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
 * Devuelve #FFFFFF o #1E293B garantizando máximo contraste legible sobre `bgHex`.
 */
export function getContrastText(bgHex) {
  const lum = getRelativeLuminance(bgHex)
  const contrastWithWhite = (1.0 + 0.05) / (lum + 0.05)
  const lumCharcoal = getRelativeLuminance('#1E293B')
  const contrastWithCharcoal = (lum + 0.05) / (lumCharcoal + 0.05)
  return contrastWithWhite >= contrastWithCharcoal ? '#FFFFFF' : '#1E293B'
}

/**
 * Convierte RGB (0-255) a HSL (h: 0-360, s: 0-1, l: 0-1)
 */
function rgbToHsl(r, g, b) {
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
 * Distancia perceptual ponderada en RGB (redmean approximation)
 */
function colorDistance(c1, c2) {
  const rMean = (c1.r + c2.r) / 2
  const dr = c1.r - c2.r
  const dg = c1.g - c2.g
  const db = c1.b - c2.b
  return Math.sqrt(
    (2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db
  )
}

/**
 * Genera un color secundario armónico cuando el logo tiene un solo tono cromático.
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
    const vbMatch = tag.match(/viewBox\s*=\s*["']\s*([-\d.]+)[,\s]+([-\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)\s*["']/i)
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
 * Detecta si la imagen tiene un fondo rectangular sólido (típico en JPG o PNG sin transparencia)
 * muestreando las 4 esquinas. Si ≥3 esquinas son opacas y muy similares, devuelve ese color de fondo.
 */
function detectOpaqueCornerBackground(data, w, h) {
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
 * Analiza una imagen DataURL en un <canvas> oculto para extraer:
 * - primary: color principal hex
 * - secondary: color secundario hex
 * - logoTone: 'light' | 'dark' | 'color'
 * - suggestedSurface: 'dark' | 'light'
 */
export function extractColorsFromDataUrl(dataUrl) {
  return new Promise((resolve) => {
    const fallback = {
      primary: '#27272A',
      secondary: '#73020C',
      logoTone: 'color',
      suggestedSurface: 'light',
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
        const solidBg = detectOpaqueCornerBackground(data, w, h)

        let totalFgPixels = 0
        let lumSum = 0
        let lightPixels = 0
        let darkPixels = 0
        let chromaticPixels = 0

        const chromaticBuckets = new Map()
        const neutralBuckets = new Map()

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]

          // Ignorar píxeles transparentes o bordes muy suavizados
          if (a < 110) continue

          // Si el archivo tiene un fondo sólido (ej. JPG blanco/negro), ignorar el fondo
          if (solidBg && colorDistance({ r, g, b }, solidBg) < 30) {
            continue
          }

          totalFgPixels += 1
          const lum = rgbLuminance(r, g, b)
          lumSum += lum

          if (lum >= 0.72) lightPixels += 1
          if (lum <= 0.22) darkPixels += 1

          const { s, l } = rgbToHsl(r, g, b)
          const isChromatic = s >= 0.16 && l >= 0.08 && l <= 0.92

          if (isChromatic) {
            chromaticPixels += 1
            // Cuantización fina (pasos de 16) para precisión cromática real
            const qr = Math.round(r / 16) * 16
            const qg = Math.round(g / 16) * 16
            const qb = Math.round(b / 16) * 16
            const key = `${qr},${qg},${qb}`

            // Peso balanceado: combina presencia real + saturación para no perder colores sobrios
            const weight = 1 + s * 1.8
            const existing = chromaticBuckets.get(key)
            if (existing) {
              existing.weight += weight
              existing.rSum += r
              existing.gSum += g
              existing.bSum += b
              existing.pixels += 1
            } else {
              chromaticBuckets.set(key, { weight, rSum: r, gSum: g, bSum: b, pixels: 1 })
            }
          } else {
            const q = Math.round(((r + g + b) / 3) / 20) * 20
            const existing = neutralBuckets.get(q)
            if (existing) {
              existing.pixels += 1
              existing.rSum += r
              existing.gSum += g
              existing.bSum += b
            } else {
              neutralBuckets.set(q, { pixels: 1, rSum: r, gSum: g, bSum: b })
            }
          }
        }

        // Caso especial: imagen completamente sólida (p.ej. fondo sólido igual al contenido)
        if (totalFgPixels === 0 && solidBg) {
          const bgLum = rgbLuminance(solidBg.r, solidBg.g, solidBg.b)
          if (bgLum >= 0.72) {
            resolve({
              primary: '#18181B',
              secondary: '#52525B',
              logoTone: 'light',
              suggestedSurface: 'dark',
            })
            return
          }
          if (bgLum <= 0.22) {
            resolve({
              primary: '#27272A',
              secondary: '#64748B',
              logoTone: 'dark',
              suggestedSurface: 'light',
            })
            return
          }
          const hex = rgbToHex(solidBg.r, solidBg.g, solidBg.b)
          resolve({
            primary: hex,
            secondary: deriveHarmoniousSecondary(hex),
            logoTone: 'color',
            suggestedSurface: 'light',
          })
          return
        }

        if (totalFgPixels === 0) {
          resolve(fallback)
          return
        }

        const avgLum = lumSum / totalFgPixels
        const lightRatio = lightPixels / totalFgPixels
        const darkRatio = darkPixels / totalFgPixels
        const chromaticRatio = chromaticPixels / totalFgPixels

        // 1. LOGO BLANCO / MUY CLARO (ej. logotipo blanco PNG/SVG para fondos oscuros)
        if (chromaticRatio < 0.14 && (avgLum >= 0.68 || lightRatio >= 0.6)) {
          resolve({
            primary: '#27272A',
            secondary: '#71717A',
            logoTone: 'light',
            suggestedSurface: 'dark',
          })
          return
        }

        // 2. LOGO NEGRO / MUY OSCURO (monocromático oscuro -> fondo claro coherente)
        if (chromaticRatio < 0.14 && (avgLum <= 0.32 || darkRatio >= 0.6)) {
          resolve({
            primary: '#18181B',
            secondary: '#52525B',
            logoTone: 'dark',
            suggestedSurface: 'light',
          })
          return
        }

        // 3. LOGO CROMÁTICO (extraer colores dominantes reales)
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
          // Gris medio monocromático
          const topNeutral = Array.from(neutralBuckets.values()).sort((a, b) => b.pixels - a.pixels)[0]
          const primaryHex = topNeutral
            ? rgbToHex(
                topNeutral.rSum / topNeutral.pixels,
                topNeutral.gSum / topNeutral.pixels,
                topNeutral.bSum / topNeutral.pixels
              )
            : '#27272A'
          const isLightLogo = avgLum >= 0.62
          resolve({
            primary: isLightLogo ? '#27272A' : primaryHex,
            secondary: deriveHarmoniousSecondary(isLightLogo ? '#27272A' : primaryHex),
            logoTone: isLightLogo ? 'light' : 'dark',
            suggestedSurface: isLightLogo ? 'dark' : 'light',
          })
          return
        }

        // Fusionar cubetas muy cercanas al color ganador para obtener el tono exacto promedio
        const winner = sortedChromatic[0]
        const primaryCluster = sortedChromatic.filter((c) => colorDistance(winner, c) < 42)
        const totalClusterPx = primaryCluster.reduce((sum, c) => sum + c.pixels, 0)
        const primaryRgb = {
          r: Math.round(primaryCluster.reduce((s, c) => s + c.r * c.pixels, 0) / totalClusterPx),
          g: Math.round(primaryCluster.reduce((s, c) => s + c.g * c.pixels, 0) / totalClusterPx),
          b: Math.round(primaryCluster.reduce((s, c) => s + c.b * c.pixels, 0) / totalClusterPx),
        }
        const primaryHex = rgbToHex(primaryRgb.r, primaryRgb.g, primaryRgb.b)

        // Buscar un segundo color realmente distinto (distancia perceptual >= 85)
        const secondaryCandidate = sortedChromatic.find(
          (candidate) => colorDistance(primaryRgb, candidate) >= 85
        )
        const secondaryHex = secondaryCandidate
          ? rgbToHex(secondaryCandidate.r, secondaryCandidate.g, secondaryCandidate.b)
          : deriveHarmoniousSecondary(primaryHex)

        // Si el logo combina mucho blanco con color (ej. letras blancas + ícono de color), activar fondo oscuro
        const hasMostlyWhiteText = lightRatio >= 0.55 && !solidBg
        resolve({
          primary: primaryHex,
          secondary: secondaryHex,
          logoTone: hasMostlyWhiteText ? 'light' : 'color',
          suggestedSurface: hasMostlyWhiteText ? 'dark' : 'light',
        })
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
