import React, { useRef, useState } from 'react'
import { Palette, RotateCcw, Sparkles, Trash2, Upload } from 'lucide-react'
import { extractColorsFromDataUrl, getContrastText } from '../utils/colorExtractor'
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
    if (!validTypes.includes(file.type)) {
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
      const dataUrl = e.target?.result
      if (typeof dataUrl === 'string') {
        const extracted = await extractColorsFromDataUrl(dataUrl)
        onUpdateDesign({
          logoDataUrl: dataUrl,
          primaryColor: extracted.primary,
          secondaryColor: extracted.secondary,
          logoExtractedPrimary: extracted.primary,
          logoExtractedSecondary: extracted.secondary,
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

  const primaryContrast = getContrastText(design.primaryColor || '#1D4ED8')

  return (
    <div className="space-y-4">
      {/* Zona Drag & Drop de Logotipo */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Logotipo de tu negocio (extrae tus colores automáticamente)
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
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => {
              processFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />

          {design.logoDataUrl ? (
            <>
              <div className="w-16 h-14 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center p-1.5 shrink-0">
                <img
                  src={design.logoDataUrl}
                  alt="Logo cargado"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#27272A] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#73020C]" />
                  {extracting ? 'Analizando colores del logo...' : 'Logo guardado localmente'}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Haz clic o arrastra otra imagen para reemplazarlo.
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onUpdateDesign({
                    logoDataUrl: '',
                    logoExtractedPrimary: null,
                    logoExtractedSecondary: null,
                  })
                }}
                title="Eliminar logo"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="w-full py-2 flex flex-col items-center justify-center text-center">
              <div className="w-9 h-9 rounded-full bg-[#73020C]/10 text-[#73020C] flex items-center justify-center mb-1.5">
                <Upload className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold text-slate-700">
                Arrastra tu logo aquí o haz clic para subir
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                PNG, JPG, WEBP o SVG · Se guarda en Base64 en tu navegador
              </p>
            </div>
          )}
        </div>
        {errorMsg && <p className="text-[11px] text-rose-600 mt-1">{errorMsg}</p>}
      </div>

      {/* Colores Manuales + Indicador de Contraste WCAG */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-slate-500" />
            Colores de marca
          </span>

          {design.logoExtractedPrimary && (
            <button
              type="button"
              onClick={() =>
                onUpdateDesign({
                  primaryColor: design.logoExtractedPrimary,
                  secondaryColor: design.logoExtractedSecondary || design.secondaryColor,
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
          <label className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 bg-white cursor-pointer hover:border-slate-300">
            <input
              type="color"
              value={design.primaryColor || '#1D4ED8'}
              onChange={(e) => onUpdateDesign({ primaryColor: e.target.value.toUpperCase() })}
              className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0"
            />
            <div className="min-w-0">
              <span className="block text-[10px] font-medium text-slate-500 uppercase">Primario</span>
              <span className="block text-xs font-mono font-semibold text-slate-800">
                {design.primaryColor || '#1D4ED8'}
              </span>
            </div>
          </label>

          <label className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 bg-white cursor-pointer hover:border-slate-300">
            <input
              type="color"
              value={design.secondaryColor || '#0EA5E9'}
              onChange={(e) => onUpdateDesign({ secondaryColor: e.target.value.toUpperCase() })}
              className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0"
            />
            <div className="min-w-0">
              <span className="block text-[10px] font-medium text-slate-500 uppercase">Secundario</span>
              <span className="block text-xs font-mono font-semibold text-slate-800">
                {design.secondaryColor || '#0EA5E9'}
              </span>
            </div>
          </label>
        </div>

        {/* Vista rápida del contraste automático */}
        <div
          className="rounded-lg px-3 py-1.5 text-[11px] font-medium flex items-center justify-between"
          style={{
            backgroundColor: design.primaryColor || '#1D4ED8',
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
          <span className="block text-[11px] font-medium text-slate-500 mb-1.5">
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
                  <span className="text-[11px] font-medium text-slate-700 truncate">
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
