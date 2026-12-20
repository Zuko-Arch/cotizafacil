import React, { useRef, useState } from 'react'
import { Moon, Palette, RotateCcw, Sparkles, Sun, Trash2, Upload } from 'lucide-react'
import {
  extractColorsFromDataUrl,
  getContrastText,
  normalizeSvgDataUrl,
} from '../utils/colorExtractor'
import { COLOR_PALETTES } from '../utils/constants'

export default function LogoUploader({ design, onUpdateDesign }) {
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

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
          logoTone: extracted.logoTone,
          surfaceMode: extracted.suggestedSurface,
          logoExtractedPrimary: extracted.primary,
          logoExtractedSecondary: extracted.secondary,
          logoExtractedSurface: extracted.suggestedSurface,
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

  const primaryContrast = getContrastText(design.primaryColor || '#27272A')
  const isLightLogo = design.logoTone === 'light'
  const surfaceMode = design.surfaceMode === 'dark' ? 'dark' : 'light'

  const toneBadgeText =
    design.logoTone === 'light'
      ? 'Logo claro/blanco detectado → Tema oscuro aplicado'
      : design.logoTone === 'dark'
        ? 'Logo oscuro/negro detectado → Fondo claro aplicado'
        : 'Colores corporativos extraídos del logo'

  return (
    <div className="space-y-4">
      {/* Zona Drag & Drop de Logotipo */}
      <div>
        <label className="block text-xs font-semibold text-[#27272A] mb-1.5">
          Logotipo de tu negocio (detecta colores y fondo automáticamente)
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
                className={`w-16 h-14 rounded-lg border flex items-center justify-center p-1.5 shrink-0 ${
                  isLightLogo
                    ? 'bg-[#27272A] border-zinc-700'
                    : 'bg-zinc-50 border-zinc-200'
                }`}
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
                    {extracting ? 'Analizando colores del logo...' : toneBadgeText}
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
                    surfaceMode: 'light',
                    logoExtractedPrimary: null,
                    logoExtractedSecondary: null,
                    logoExtractedSurface: null,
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
                PNG, JPG, WEBP o SVG · Adapta colores y fondo claro/oscuro al instante
              </p>
            </div>
          )}
        </div>
        {errorMsg && <p className="text-[11px] text-rose-600 mt-1">{errorMsg}</p>}
      </div>

      {/* Modo de fondo del documento (Claro / Oscuro) */}
      <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
        <div>
          <span className="block text-[11px] font-semibold text-[#27272A]">
            Fondo del documento
          </span>
          <span className="block text-[10px] text-[#5E6064]">
            Automático según tu logo (editable)
          </span>
        </div>
        <div className="inline-flex rounded-lg bg-white border border-zinc-200 p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => onUpdateDesign({ surfaceMode: 'light' })}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              surfaceMode === 'light'
                ? 'bg-[#27272A] text-white shadow-xs'
                : 'text-[#5E6064] hover:text-[#27272A]'
            }`}
          >
            <Sun className="w-3 h-3" /> Claro
          </button>
          <button
            type="button"
            onClick={() => onUpdateDesign({ surfaceMode: 'dark' })}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              surfaceMode === 'dark'
                ? 'bg-[#27272A] text-white shadow-xs'
                : 'text-[#5E6064] hover:text-[#27272A]'
            }`}
          >
            <Moon className="w-3 h-3" /> Oscuro
          </button>
        </div>
      </div>

      {/* Colores Manuales + Indicador de Contraste WCAG */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#27272A] flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[#5E6064]" />
            Colores de marca
          </span>

          {design.logoExtractedPrimary && (
            <button
              type="button"
              onClick={() =>
                onUpdateDesign({
                  primaryColor: design.logoExtractedPrimary,
                  secondaryColor: design.logoExtractedSecondary || design.secondaryColor,
                  surfaceMode: design.logoExtractedSurface || 'light',
                })
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#73020C] hover:text-[#5A0209]"
            >
              <RotateCcw className="w-3 h-3" />
              Restaurar colores del logo
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex items-center gap-2.5 p-2 rounded-lg border border-zinc-200 bg-white cursor-pointer hover:border-zinc-300">
            <input
              type="color"
              value={design.primaryColor || '#27272A'}
              onChange={(e) => onUpdateDesign({ primaryColor: e.target.value.toUpperCase() })}
              className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0"
            />
            <div className="min-w-0">
              <span className="block text-[10px] font-medium text-[#5E6064] uppercase">Primario</span>
              <span className="block text-xs font-mono-num font-semibold text-[#27272A]">
                {design.primaryColor || '#27272A'}
              </span>
            </div>
          </label>

          <label className="flex items-center gap-2.5 p-2 rounded-lg border border-zinc-200 bg-white cursor-pointer hover:border-zinc-300">
            <input
              type="color"
              value={design.secondaryColor || '#73020C'}
              onChange={(e) => onUpdateDesign({ secondaryColor: e.target.value.toUpperCase() })}
              className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0"
            />
            <div className="min-w-0">
              <span className="block text-[10px] font-medium text-[#5E6064] uppercase">Secundario</span>
              <span className="block text-xs font-mono-num font-semibold text-[#27272A]">
                {design.secondaryColor || '#73020C'}
              </span>
            </div>
          </label>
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
