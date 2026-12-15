/**
 * Utilidades de color corporativo:
 * - Extracción de color primario y secundario desde un logotipo en <canvas> oculto.
 * - Cálculo de luminancia relativa (WCAG 2.1) para contraste automático de texto.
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
  if (!hex || typeof hex !== 'string') return { r: 29, g: 78, b: 216 }
  const clean = hex.replace('#', '').trim()
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6)
  const num = parseInt(full, 16)
  if (Number.isNaN(num)) return { r: 29, g: 78, b: 216 }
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

/**
 * Luminancia relativa según WCAG 2.1 (0 = negro, 1 = blanco)
 */
export function getRelativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex)
  const toLinear = (channel) => {
    const sRGB = channel / 255
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4)
  }
  const R = toLinear(r)
  const G = toLinear(g)
  const B = toLinear(b)
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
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
 * Distancia perceptual simple en espacio RGB para elegir un secundario distinguible.
 */
function colorDistance(c1, c2) {
  const dr = c1.r - c2.r
  const dg = c1.g - c2.g
  const db = c1.b - c2.b
  return Math.sqrt(dr * dr + dg * dg + db * db)
}

function getSaturation(r, g, b) {
  const max = Math.max(r, g, b) / 255
  const min = Math.min(r, g, b) / 255
  if (max === 0) return 0
  return (max - min) / max
}

/**
 * Genera un color secundario armónico si el logo es monocromático.
 */
function deriveHarmoniousSecondary(hex) {
  const { r, g, b } = hexToRgb(hex)
  const lum = getRelativeLuminance(hex)
  if (lum < 0.35) {
    // Aclarar hacia un tono vibrante
    return rgbToHex(r + (255 - r) * 0.32, g + (255 - g) * 0.32, b + (255 - b) * 0.32)
  }
  // Oscurecer un poco para crear contraste
  return rgbToHex(r * 0.72, g * 0.72, b * 0.72)
}

/**
 * Analiza una imagen DataURL en un <canvas> oculto para extraer Primary & Secondary.
 * Ignora píxeles transparentes, blancos puros y negros puros.
 */
export function extractColorsFromDataUrl(dataUrl) {
  return new Promise((resolve) => {
    const fallback = { primary: '#1D4ED8', secondary: '#0EA5E9' }
    if (!dataUrl || typeof document === 'undefined') {
      resolve(fallback)
      return
    }

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const maxDim = 96
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1))
        const w = Math.max(1, Math.round((img.width || 96) * scale))
        const h = Math.max(1, Math.round((img.height || 96) * scale))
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
        const buckets = new Map()

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]

          // Ignorar transparencias
          if (a < 140) continue

          // Ignorar blancos casi puros y negros casi puros
          const isNearWhite = r > 238 && g > 238 && b > 238
          const isNearBlack = r < 22 && g < 22 && b < 22
          if (isNearWhite || isNearBlack) continue

          // Cuantización en cubetas de 24 niveles
          const qr = Math.round(r / 24) * 24
          const qg = Math.round(g / 24) * 24
          const qb = Math.round(b / 24) * 24
          const key = `${qr},${qg},${qb}`

          const sat = getSaturation(r, g, b)
          // Damos más peso a colores con saturación real frente a grises neutros
          const weight = 1 + sat * 2.2

          const existing = buckets.get(key)
          if (existing) {
            existing.count += weight
            existing.rSum += r
            existing.gSum += g
            existing.bSum += b
            existing.pixels += 1
          } else {
            buckets.set(key, {
              count: weight,
              rSum: r,
              gSum: g,
              bSum: b,
              pixels: 1,
            })
          }
        }

        const sorted = Array.from(buckets.values())
          .map((bucket) => ({
            r: Math.round(bucket.rSum / bucket.pixels),
            g: Math.round(bucket.gSum / bucket.pixels),
            b: Math.round(bucket.bSum / bucket.pixels),
            score: bucket.count,
          }))
          .sort((a, b) => b.score - a.score)

        if (sorted.length === 0) {
          resolve(fallback)
          return
        }

        const primaryRgb = sorted[0]
        const primaryHex = rgbToHex(primaryRgb.r, primaryRgb.g, primaryRgb.b)

        // Buscar el segundo color más representativo con distancia perceptual suficiente
        const secondaryRgb = sorted.find(
          (candidate) => colorDistance(primaryRgb, candidate) >= 65
        )
        const secondaryHex = secondaryRgb
          ? rgbToHex(secondaryRgb.r, secondaryRgb.g, secondaryRgb.b)
          : deriveHarmoniousSecondary(primaryHex)

        resolve({ primary: primaryHex, secondary: secondaryHex })
      } catch {
        resolve(fallback)
      }
    }
    img.onerror = () => resolve(fallback)
    img.src = dataUrl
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
    img.src = dataUrl
  })
}
