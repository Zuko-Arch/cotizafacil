import React, { useState } from 'react'
import {
  CheckCircle2,
  Cloud,
  CloudUpload,
  Loader2,
  LogOut,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../utils/supabaseClient'

export default function AuthModal({
  isOpen,
  onClose,
  user,
  syncing,
  lastSyncedAt,
  onManualSync,
  onSignOut,
}) {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  if (!isOpen) return null

  const handleEmailAuth = async (e) => {
    e.preventDefault()
    if (!isSupabaseConfigured || !supabase) {
      setMessage({
        type: 'error',
        text: 'Supabase aún no está configurado en las variables de entorno.',
      })
      return
    }
    setLoading(true)
    setMessage({ type: '', text: '' })
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        setMessage({
          type: 'success',
          text: '¡Cuenta creada! Revisa tu correo para confirmar (si está activada la confirmación) e inicia sesión.',
        })
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        setMessage({ type: 'success', text: 'Sesión iniciada correctamente.' })
        setTimeout(() => onClose(), 500)
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err?.message || 'No se pudo completar la autenticación. Verifica tus datos.',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    if (!isSupabaseConfigured || !supabase) return
    setLoading(true)
    setMessage({ type: '', text: '' })
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      })
      if (error) throw error
    } catch (err) {
      setMessage({
        type: 'error',
        text:
          err?.message ||
          'El inicio con Google requiere activar el proveedor Google en el panel de Supabase Auth.',
      })
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/55 backdrop-blur-xs p-4 print:hidden no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cuenta y sincronización en la nube"
        className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-zinc-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#27272A] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#73020C] flex items-center justify-center">
              <Cloud className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="font-heading text-sm font-bold">
                {user ? 'Tu Cuenta en la Nube' : 'Sincroniza tus cotizaciones'}
              </h2>
              <p className="text-[11px] text-zinc-300">
                Respaldo gratuito con Supabase · Opcional
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {user ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-emerald-900">Conectado y protegido</p>
                  <p className="text-xs text-emerald-800 truncate">{user.email}</p>
                  {lastSyncedAt && (
                    <p className="text-[11px] text-emerald-700 mt-1">
                      Última sincronización: {lastSyncedAt}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={syncing}
                onClick={onManualSync}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#73020C] hover:bg-[#5A0209] disabled:opacity-60 text-white text-xs font-bold transition"
              >
                {syncing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CloudUpload className="w-4 h-4" />
                )}
                <span>{syncing ? 'Sincronizando...' : 'Sincronizar datos ahora'}</span>
              </button>

              <button
                type="button"
                onClick={onSignOut}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-[#27272A] text-xs font-semibold transition"
              >
                <LogOut className="w-4 h-4 text-[#5E6064]" />
                <span>Cerrar sesión (tus datos locales se conservan)</span>
              </button>
            </div>
          ) : (
            <>
              <div className="flex rounded-xl bg-zinc-100 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setMessage({ type: '', text: '' })
                  }}
                  className={`flex-1 py-1.5 rounded-lg transition ${
                    mode === 'login' ? 'bg-white text-[#27272A] shadow-xs' : 'text-[#5E6064]'
                  }`}
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup')
                    setMessage({ type: '', text: '' })
                  }}
                  className={`flex-1 py-1.5 rounded-lg transition ${
                    mode === 'signup' ? 'bg-white text-[#27272A] shadow-xs' : 'text-[#5E6064]'
                  }`}
                >
                  Crear cuenta gratis
                </button>
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#27272A] mb-1">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs text-[#27272A] focus:border-[#73020C] focus:ring-2 focus:ring-[#73020C]/15 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#27272A] mb-1">
                    Contraseña
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs text-[#27272A] focus:border-[#73020C] focus:ring-2 focus:ring-[#73020C]/15 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#73020C] hover:bg-[#5A0209] disabled:opacity-60 text-white text-xs font-bold transition"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Mail className="w-4 h-4" />
                  )}
                  <span>{mode === 'login' ? 'Entrar a mi cuenta' : 'Crear cuenta gratis'}</span>
                </button>
              </form>

              <div className="relative py-1 flex items-center">
                <div className="flex-1 border-t border-zinc-200" />
                <span className="px-2.5 text-[10px] font-semibold uppercase text-zinc-400">o</span>
                <div className="flex-1 border-t border-zinc-200" />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleLogin}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-[#27272A] text-xs font-semibold transition"
              >
                <span className="font-bold text-[#103B58]">G</span>
                <span>Continuar con Google</span>
              </button>

              {message.text && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium ${
                    message.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border border-rose-200 text-rose-800'
                  }`}
                >
                  {message.text}
                </div>
              )}

              <p className="flex items-start gap-1.5 text-[10px] text-[#5E6064] leading-relaxed">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Iniciar sesión es <strong>100% opcional</strong>. Tus cotizaciones siguen
                  funcionando gratis sin cuenta; al entrar se guardan en tu nube privada con
                  seguridad RLS para acceder desde cualquier dispositivo.
                </span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
