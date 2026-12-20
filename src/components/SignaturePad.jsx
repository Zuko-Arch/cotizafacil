import React, { useEffect, useRef, useState } from 'react'
import { Check, Eraser, PenTool, Trash2, Upload } from 'lucide-react'

export default function SignaturePad({ design, onUpdateDesign }) {
  const canvasRef = useRef(null)
  const fileRef = useRef(null)
  const [mode, setMode] = useState('draw') // 'draw' | 'upload'
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasStroke, setHasStroke] = useState(false)
  const [inkColor, setInkColor] = useState('#0F172A')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 2.4
    ctx.strokeStyle = inkColor
  }, [inkColor, mode])

  const getPoint = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.setPointerCapture(e.pointerId)
    const ctx = canvas.getContext('2d')
    const pt = getPoint(e)
    ctx.strokeStyle = inkColor
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(pt.x, pt.y)
    setIsDrawing(true)
    setHasStroke(true)
  }

  const handlePointerMove = (e) => {
    if (!isDrawing) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const pt = getPoint(e)
    ctx.lineTo(pt.x, pt.y)
    ctx.stroke()
  }

  const handlePointerUp = () => {
    if (!isDrawing) return
    setIsDrawing(false)
    const canvas = canvasRef.current
    if (canvas) {
      onUpdateDesign({ signatureDataUrl: canvas.toDataURL('image/png') })
    }
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    setHasStroke(false)
    onUpdateDesign({ signatureDataUrl: '' })
  }

  const handleUploadPng = (file) => {
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return
    const reader = new FileReader()
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        onUpdateDesign({ signatureDataUrl: e.target.result })
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#27272A] flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5 text-[#73020C]" />
          Firma Digital / Sello
        </span>

        <div className="inline-flex rounded-lg bg-white border border-zinc-200 p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setMode('draw')}
            className={`px-2 py-0.5 rounded-md font-medium transition ${
              mode === 'draw' ? 'bg-[#27272A] text-white' : 'text-[#5E6064] hover:text-[#27272A]'
            }`}
          >
            Dibujar
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2 py-0.5 rounded-md font-medium transition ${
              mode === 'upload' ? 'bg-[#27272A] text-white' : 'text-[#5E6064] hover:text-[#27272A]'
            }`}
          >
            Subir PNG
          </button>
        </div>
      </div>

      {mode === 'draw' ? (
        <div className="space-y-2">
          <div className="relative rounded-lg border border-slate-300 bg-white overflow-hidden">
            <canvas
              ref={canvasRef}
              width={420}
              height={120}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-24 touch-none cursor-crosshair block"
            />
            {!hasStroke && !design.signatureDataUrl && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-300 select-none">
                Dibuja tu firma con mouse o dedo aquí
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {['#27272A', '#73020C', '#103B58'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setInkColor(c)}
                  title="Color de tinta"
                  className={`w-5 h-5 rounded-full border-2 ${
                    inkColor === c ? 'border-blue-500 scale-110' : 'border-white shadow'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {design.signatureDataUrl && (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                  <Check className="w-3 h-3" /> Guardada
                </span>
              )}
              <button
                type="button"
                onClick={clearCanvas}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 hover:bg-slate-200/70 transition"
              >
                <Eraser className="w-3 h-3" /> Limpiar
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/webp,image/jpeg"
            className="hidden"
            onChange={(e) => {
              handleUploadPng(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full py-3 px-3 rounded-lg border-2 border-dashed border-slate-300 bg-white hover:border-blue-400 text-xs font-medium text-slate-600 flex items-center justify-center gap-2 transition"
          >
            <Upload className="w-4 h-4 text-blue-600" />
            Subir imagen de firma o sello (PNG transparente recomendado)
          </button>
        </div>
      )}

      {design.signatureDataUrl && (
        <div className="flex items-center justify-between gap-2 bg-white rounded-lg border border-slate-200 px-3 py-1.5">
          <img
            src={design.signatureDataUrl}
            alt="Vista previa firma"
            className="h-9 object-contain"
          />
          <button
            type="button"
            onClick={() => {
              setHasStroke(false)
              onUpdateDesign({ signatureDataUrl: '' })
            }}
            className="text-slate-400 hover:text-rose-600 p-1"
            title="Quitar firma"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
            Nombre bajo la firma
          </label>
          <input
            type="text"
            value={design.signatureName || ''}
            onChange={(e) => onUpdateDesign({ signatureName: e.target.value })}
            placeholder="Tu nombre y apellido"
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
            Cargo / Rol
          </label>
          <input
            type="text"
            value={design.signatureRole || ''}
            onChange={(e) => onUpdateDesign({ signatureRole: e.target.value })}
            placeholder="Tu cargo en la empresa"
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  )
}
