import React, { useRef, useState } from 'react'
import { Palette, RotateCcw, Sparkles, Trash2, Upload } from 'lucide-react'
import {
  extractColorsFromDataUrl,
  getContrastText,
  normalizeSvgDataUrl,
} from '../utils/colorExtractor'
import { COLOR_PALETTES } from '../utils/constants'

const QUICK_LOGO_BG_PRESETS = [
  { label: 'Blanco', hex: '#FFFFFF' },
  { label: 'Carbón', hex: '#18181B' },
  { label: 'Azul Noche', hex: '#0F172A' },
  { label: 'Vino', hex: '#73020C' },
  { label: 'Gris Suave', hex: '#F4F4F5' },
]

export default function LogoUploader({ design, onUpdateDesign }) {
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [paletteTarget, setPaletteTarget] = useState('primary') // 'primary' | 'secondary' | 'logoBg'

  const processFile = async (file) => {
    setErrorMsg('')
    if (!file) return
    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
    const isSvgExt = file.name?.toLowerCase().endsWith('.svg')
    if (!validTypes.includes(file.type) && !isSvgExt) {
      setErrorMsg('Formato no soportado. Usa PNG, JPG, WEBP o SVG.')
      return
    }
    if (file.size > 3 * 1024 * 1024) {
      setErrorMsg('El logotipo no debe superar 3 MB para mantenerse ágil en el navegador.')
      return
    }

    setExtracting(true)
    const reader = new FileReader()
    reader.onload = async (e) => {
      const rawDataUrl = e.target?.result
      if (typeof rawDataUrl === 'string') {
        const dataUrl = normalizeSvgDataUrl(rawDataUrl)
        const extracted = await extractColorsFromDataUrl(dataUrl)
        onUpdateDesign({
          logoDataUrl: dataUrl,
          primaryColor: extracted.primary,
          secondaryColor: extracted.secondary,
          logoBgColor: extracted.logoBgColor,
          logoTone: extracted.logoTone,
          logoExtractedPalette: extracted.palette,
          logoExtractedPrimary: extracted.primary,
          logoExtractedSecondary: extracted.secondary,
          logoExtractedBg: extracted.logoBgColor,
          logoRecommendation: extracted.recommendation,
        })
      }
      setExtracting(false)
    }
    reader.onerror = () => {
      setErrorMsg('No se pudo leer la imagen seleccionada.')
      setExtracting(false)
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer?.files?.[0]
    processFile(file)
  }

  const handleExtractedSwatchClick = (hex) => {
    if (paletteTarget === 'primary') {
      onUpdateDesign({ primaryColor: hex })
    } else if (paletteTarget === 'secondary') {
      onUpdateDesign({ secondaryColor: hex })
    } else {
      onUpdateDesign({ logoBgColor: hex })
    }
  }

  const primaryContrast = getContrastText(design.primaryColor || '#27272A')
  const logoBgColor = design.logoBgColor || '#FFFFFF'
  const extractedPalette = Array.isArray(design.logoExtractedPalette)
    ? design.logoExtractedPalette.slice(0, 5)
    : []

  return (
    <div className="space-y-4">
      {/* Zona Drag & Drop de Logotipo */}
      <div>
        <label className="block text-xs font-semibold text-[#27272A] mb-1.5">
          Logotipo de tu negocio (extrae paleta y recomienda contraste)
        </label>
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative cursor-pointer rounded-xl border-2 border-dashed p-3.5 transition-all flex items-center gap-3.5 ${
            isDragging
              ? 'border-[#73020C] bg-[#73020C]/5'
              : 'border-zinc-200 hover:border-[#73020C]/50 hover:bg-zinc-50/70 bg-white'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
            className="hidden"
            onChange={(e) => {
              processFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />

          {design.logoDataUrl ? (
            <>
              <div
                className="w-16 h-14 rounded-lg border border-zinc-300/80 flex items-center justify-center p-1.5 shrink-0 transition-colors"
                style={{ backgroundColor: logoBgColor }}
              >
                <img
                  src={design.logoDataUrl}
                  alt="Logo cargado"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#27272A] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#73020C] shrink-0" />
                  <span className="truncate">
                    {extracting ? 'Analizando colores del logo...' : 'Logo guardado localmente'}
                  </span>
                </p>
                <p className="text-[11px] text-[#5E6064] mt-0.5">
                  Haz clic o arrastra otra imagen para reemplazarlo.
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onUpdateDesign({
                    logoDataUrl: '',
                    logoTone: 'none',
                    logoBgColor: '#FFFFFF',
                    logoExtractedPalette: [],
                    logoExtractedPrimary: null,
                    logoExtractedSecondary: null,
                    logoExtractedBg: null,
                    logoRecommendation: '',
                  })
                }}
                title="Eliminar logo"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="w-full py-2 flex flex-col items-center justify-center text-center">
              <div className="w-9 h-9 rounded-full bg-[#73020C]/10 text-[#73020C] flex items-center justify-center mb-1.5">
                <Upload className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold text-[#27272A]">
                Arrastra tu logo aquí o haz clic para subir
              </p>
              <p className="text-[11px] text-[#5E6064] mt-0.5">
                PNG, JPG, WEBP o SVG · Hoja siempre imprimible en claro con cabecera adaptable
              </p>
            </div>
          )}
        </div>
        {errorMsg && <p className="text-[11px] text-rose-600 mt-1">{errorMsg}</p>}
      </div>

      {/* CUADRO DE PALETA EXTRAÍDA DEL LOGO (MÁX. 5 COLORES) + RECOMENDACIÓN */}
      {design.logoDataUrl && (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/90 p-3 space-y-2.5">
          {design.logoRecommendation && (
            <div className="flex items-start justify-between gap-2 text-[11px] leading-snug text-[#27272A] bg-white border border-zinc-200/80 rounded-lg px-2.5 py-2">
              <p className="flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#73020C] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#73020C]">Recomendación:</strong>{' '}
                  {design.logoRecommendation}
                </span>
              </p>
            </div>
          )}

          {extractedPalette.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[11px] font-bold text-[#27272A]">
                  Paleta de tu logo ({extractedPalette.length}/5 colores)
                </span>
                <div className="inline-flex rounded-lg bg-white border border-zinc-200 p-0.5 text-[10px] font-semibold">
                  {[
                    { id: 'primary', label: 'Primario' },
                    { id: 'secondary', label: 'Secundario' },
                    { id: 'logoBg', label: 'Fondo Logo' },
                  ].map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setPaletteTarget(role.id)}
                      className={`px-2 py-0.5 rounded-md transition ${
                        paletteTarget === role.id
                          ? 'bg-[#27272A] text-white'
                          : 'text-[#5E6064] hover:text-[#27272A]'
                      }`}
                    >
                      {role.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {extractedPalette.map((hex) => {
                  const isAssigned =
                    (paletteTarget === 'primary' &&
                      design.primaryColor?.toUpperCase() === hex.toUpperCase()) ||
                    (paletteTarget === 'secondary' &&
                      design.secondaryColor?.toUpperCase() === hex.toUpperCase()) ||
                    (paletteTarget === 'logoBg' &&
                      logoBgColor.toUpperCase() === hex.toUpperCase())

                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => handleExtractedSwatchClick(hex)}
                      title={`Aplicar ${hex} a ${
                        paletteTarget === 'primary'
                          ? 'Color Primario'
                          : paletteTarget === 'secondary'
                            ? 'Color Secundario'
                            : 'Fondo del Logo'
                      }`}
                      className={`group flex flex-col items-center gap-1 p-1.5 rounded-lg border bg-white transition ${
                        isAssigned
                          ? 'border-[#73020C] ring-1 ring-[#73020C]/30'
                          : 'border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      <span
                        className="w-full h-6 rounded-md border border-zinc-200 shadow-2xs"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="text-[9px] font-mono-num font-semibold text-[#5E6064] group-hover:text-[#27272A]">
                        {hex}
                      </span>
                    </button>
                  )
                })}
              </div>
              <p className="text-[10px] text-[#5E6064]">
                Elige arriba qué quieres cambiar y haz clic en cualquier color extraído de tu logo.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Colores Manuales: Primario, Secundario y Fondo del Logo */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#27272A] flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[#5E6064]" />
            Colores del documento y fondo del logo
          </span>

          {design.logoExtractedPrimary && (
            <button
              type="button"
              onClick={() =>
                onUpdateDesign({
                  primaryColor: design.logoExtractedPrimary,
                  secondaryColor: design.logoExtractedSecondary || design.secondaryColor,
                  logoBgColor: design.logoExtractedBg || '#FFFFFF',
                })
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#73020C] hover:text-[#5A0209] shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              Restaurar recomendados
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <label className="flex items-center gap-2 p-2 rounded-lg border border-zinc-200 bg-white cursor-pointer hover:border-zinc-300">
            <input
              type="color"
              value={design.primaryColor || '#27272A'}
              onChange={(e) => onUpdateDesign({ primaryColor: e.target.value.toUpperCase() })}
              className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
            />
            <div className="min-w-0">
              <span className="block text-[9px] font-semibold text-[#5E6064] uppercase">
                Primario
              </span>
              <span className="block text-[11px] font-mono-num font-semibold text-[#27272A] truncate">
                {design.primaryColor || '#27272A'}
              </span>
            </div>
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg border border-zinc-200 bg-white cursor-pointer hover:border-zinc-300">
            <input
              type="color"
              value={design.secondaryColor || '#73020C'}
              onChange={(e) => onUpdateDesign({ secondaryColor: e.target.value.toUpperCase() })}
              className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
            />
            <div className="min-w-0">
              <span className="block text-[9px] font-semibold text-[#5E6064] uppercase">
                Secundario
              </span>
              <span className="block text-[11px] font-mono-num font-semibold text-[#27272A] truncate">
                {design.secondaryColor || '#73020C'}
              </span>
            </div>
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg border border-zinc-200 bg-white cursor-pointer hover:border-zinc-300">
            <input
              type="color"
              value={logoBgColor}
              onChange={(e) => onUpdateDesign({ logoBgColor: e.target.value.toUpperCase() })}
              className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
            />
            <div className="min-w-0">
              <span className="block text-[9px] font-semibold text-[#5E6064] uppercase">
                Fondo Logo
              </span>
              <span className="block text-[11px] font-mono-num font-semibold text-[#27272A] truncate">
                {logoBgColor}
              </span>
            </div>
          </label>
        </div>

        {/* Atajos rápidos para el Fondo donde está el Logo */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold text-[#5E6064] mr-0.5">
            Fondo rápido del logo:
          </span>
          {QUICK_LOGO_BG_PRESETS.map((bg) => {
            const active = logoBgColor.toUpperCase() === bg.hex.toUpperCase()
            return (
              <button
                key={bg.hex}
                type="button"
                onClick={() => onUpdateDesign({ logoBgColor: bg.hex })}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-medium transition ${
                  active
                    ? 'border-[#73020C] bg-[#73020C]/5 text-[#73020C] font-bold'
                    : 'border-zinc-200 bg-white text-[#5E6064] hover:border-zinc-300'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-zinc-300"
                  style={{ backgroundColor: bg.hex }}
                />
                {bg.label}
              </button>
            )
          })}
        </div>

        {/* Vista rápida del contraste automático */}
        <div
          className="rounded-lg px-3 py-1.5 text-[11px] font-medium flex items-center justify-between"
          style={{
            backgroundColor: design.primaryColor || '#27272A',
            color: primaryContrast,
          }}
        >
          <span>Contraste automático WCAG</span>
          <span className="font-mono text-[10px] opacity-90">
            Texto: {primaryContrast === '#FFFFFF' ? 'Blanco (#FFF)' : 'Carbón (#1E293B)'}
          </span>
        </div>

        {/* 6 Paletas Predefinidas */}
        <div>
          <span className="block text-[11px] font-medium text-[#5E6064] mb-1.5">
            Paletas profesionales rápidas
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {COLOR_PALETTES.map((palette) => {
              const active =
                design.primaryColor?.toUpperCase() === palette.primary.toUpperCase() &&
                design.secondaryColor?.toUpperCase() === palette.secondary.toUpperCase()
              return (
                <button
                  key={palette.id}
                  type="button"
                  onClick={() =>
                    onUpdateDesign({
                      primaryColor: palette.primary,
                      secondaryColor: palette.secondary,
                    })
                  }
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-left transition ${
                    active
                      ? 'border-[#73020C] bg-[#73020C]/5 ring-1 ring-[#73020C]/25'
                      : 'border-zinc-200 bg-white hover:border-zinc-300'
                  }`}
                >
                  <span className="flex items-center shrink-0">
                    <span
                      className="w-3.5 h-3.5 rounded-l-full"
                      style={{ backgroundColor: palette.primary }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-r-full"
                      style={{ backgroundColor: palette.secondary }}
                    />
                  </span>
                  <span className="text-[11px] font-medium text-[#27272A] truncate">
                    {palette.name}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
