import React, { useEffect, useState } from 'react'
import {
  ArrowRight,
  CloudUpload,
  Eye,
  EyeOff,
  FileCheck2,
  Laptop,
  Loader2,
  LogOut,
  Palette,
  ShieldCheck,
  X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../utils/supabaseClient'
import BzartBrandMark from './BzartBrandMark'

function GoogleIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.615 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.64 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  )
}

function formatAuthError(rawMessage) {
  const msg = (rawMessage || '').toLowerCase()
  if (msg.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.'
  }
  if (msg.includes('user already registered')) {
    return 'Este correo ya tiene una cuenta registrada. Selecciona "Iniciar sesión".'
  }
  if (msg.includes('email not confirmed')) {
    return 'Debes confirmar tu correo electrónico antes de entrar. Revisa tu bandeja de entrada.'
  }
  if (msg.includes('password should be at least')) {
    return 'La contraseña debe tener al menos 6 caracteres.'
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Demasiados intentos seguidos. Espera un momento antes de intentarlo de nuevo.'
  }
  return 'No se pudo completar el acceso. Verifica tu correo y contraseña.'
}

const ACCOUNT_BENEFITS = [
  {
    icon: Laptop,
    bg: '#DCEEB1',
    title: 'Desde cualquier equipo',
    desc: 'Consulta y edita tus cotizaciones en tu computadora o celular.',
  },
  {
    icon: Palette,
    bg: '#C5B0F4',
    title: 'Tu marca siempre lista',
    desc: 'Guarda tu logotipo, colores, firma y servicios frecuentes.',
  },
  {
    icon: FileCheck2,
    bg: '#F4ECD6',
    title: 'Gratis y sin límites',
    desc: 'Descarga en PDF, Word y Excel sin marcas de agua.',
  },
]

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
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [googleEnabled, setGoogleEnabled] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    if (!isOpen || user || !isSupabaseConfigured) return undefined
    let active = true
    const baseUrl = import.meta.env.VITE_SUPABASE_URL
    const apiKey = import.meta.env.VITE_SUPABASE_ANON_KEY
    if (!baseUrl || !apiKey) return undefined

    fetch(`${baseUrl}/auth/v1/settings`, {
      headers: { apikey: apiKey },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active) {
          setGoogleEnabled(Boolean(data?.external?.google))
        }
      })
      .catch(() => {
        if (active) setGoogleEnabled(false)
      })

    return () => {
      active = false
    }
  }, [isOpen, user])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleEmailAuth = async (e) => {
    e.preventDefault()
    if (!isSupabaseConfigured || !supabase) {
      setMessage({
        type: 'error',
        text: 'El servicio de cuentas no está disponible en este momento.',
      })
      return
    }
    setLoading(true)
    setMessage({ type: '', text: '' })
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data?.session) {
          setMessage({ type: 'success', text: '¡Cuenta creada! Sesión iniciada.' })
          setTimeout(() => onClose(), 500)
        } else {
          setMessage({
            type: 'success',
            text: '¡Cuenta creada! Revisa tu bandeja de correo para confirmar tu cuenta y luego inicia sesión.',
          })
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        setMessage({ type: 'success', text: 'Sesión iniciada correctamente.' })
        setTimeout(() => onClose(), 450)
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: formatAuthError(err?.message),
      })
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setMessage({
        type: 'error',
        text: 'El inicio de sesión no está disponible temporalmente.',
      })
      return
    }

    setGoogleLoading(true)
    setMessage({ type: '', text: '' })

    try {
      // Verificación en tiempo real para evitar redirecciones a errores 400 si Google aún se está habilitando
      let isProviderReady = googleEnabled
      if (!isProviderReady) {
        const baseUrl = import.meta.env.VITE_SUPABASE_URL
        const apiKey = import.meta.env.VITE_SUPABASE_ANON_KEY
        if (baseUrl && apiKey) {
          const res = await fetch(`${baseUrl}/auth/v1/settings`, {
            headers: { apikey: apiKey },
          })
          if (res.ok) {
            const data = await res.json()
            isProviderReady = Boolean(data?.external?.google)
            setGoogleEnabled(isProviderReady)
          }
        }
      }

      if (!isProviderReady) {
        setMessage({
          type: 'info',
          text: 'El acceso directo con Google / Gmail se está terminando de activar. Mientras tanto, puedes entrar en segundos con tu correo electrónico aquí abajo.',
        })
        setGoogleLoading(false)
        return
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: { prompt: 'select_account' },
        },
      })
      if (error) throw error
    } catch {
      setMessage({
        type: 'error',
        text: 'No se pudo conectar con Google en este momento. Intenta ingresar con tu correo electrónico.',
      })
      setGoogleLoading(false)
    }
  }

  const userInitial = (user?.email || 'U').trim().charAt(0).toUpperCase()

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-5 print:hidden no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Acceso a tu cuenta"
        className={`w-full rounded-[24px] bg-white border border-[#E6E6E6] shadow-[0_32px_90px_rgba(0,0,0,0.32)] overflow-hidden ${
          user ? 'max-w-md' : 'max-w-[820px]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {user ? (
          /* ESTADO: USUARIO CONECTADO */
          <div>
            <div className="px-6 py-5 bg-black text-white flex items-center justify-between gap-3">
              <div>
                <span className="font-mono-eyebrow text-[10px] text-[#C5B0F4] block">
                  MI CUENTA
                </span>
                <h2 className="font-heading text-lg font-bold tracking-tight mt-0.5">
                  Perfil sincronizado
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#F7F7F5] border border-[#E6E6E6]">
                <div className="w-12 h-12 rounded-2xl bg-[#C5B0F4] text-black font-heading font-extrabold text-lg flex items-center justify-center shrink-0">
                  {userInitial}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C8E6CD] text-black text-[11px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1EA64A]" />
                    Sesión activa
                  </span>
                  <p className="text-sm font-semibold text-black truncate mt-1">{user.email}</p>
                  {lastSyncedAt && (
                    <p className="text-[11px] text-[#555555] mt-0.5">
                      Última actualización: {lastSyncedAt}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={syncing}
                  onClick={onManualSync}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 rounded-full bg-black hover:bg-neutral-800 disabled:opacity-60 text-white text-sm font-semibold transition"
                >
                  {syncing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CloudUpload className="w-4 h-4" />
                  )}
                  <span>{syncing ? 'Guardando cambios...' : 'Sincronizar datos ahora'}</span>
                </button>

                <button
                  type="button"
                  onClick={onSignOut}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 rounded-full border border-[#E6E6E6] hover:border-black hover:bg-[#F7F7F5] text-black text-sm font-medium transition"
                >
                  <LogOut className="w-4 h-4 text-[#555555]" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ESTADO: LOGIN / REGISTRO SPLIT STUDIO (SISTEMA FIGMA GETDESIGN.MD) */
          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
            {/* Columna Izquierda Editorial (Negro puro + bloques pastel Figma) */}
            <div className="hidden md:flex md:col-span-5 bg-black text-white p-8 flex-col justify-between relative overflow-hidden">
              {/* Detalle geométrico sutil en esquina superior derecha */}
              <div
                aria-hidden="true"
                className="absolute -top-12 -right-12 w-36 h-36 rounded-3xl bg-[#C5B0F4]/15 rotate-12 pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-10 -left-10 w-32 h-32 rounded-3xl bg-[#DCEEB1]/10 -rotate-12 pointer-events-none"
              />

              <div className="relative z-10 space-y-6">
                <BzartBrandMark variant="dark" showToolBadge={true} size="sm" />

                <div>
                  <span className="font-mono-eyebrow text-[10px] text-[#DCEEB1] inline-block px-2.5 py-1 rounded-full bg-white/10">
                    CUENTA GRATUITA
                  </span>
                  <h2 className="font-heading text-[26px] font-bold leading-[1.15] tracking-[-0.03em] mt-3.5 text-white">
                    Tus cotizaciones, siempre contigo.
                  </h2>
                  <p className="text-xs text-neutral-300 leading-relaxed mt-2.5">
                    Centraliza tu marca, clientes e historial profesional para trabajar con agilidad
                    desde cualquier lugar.
                  </p>
                </div>

                {/* Tarjetas tipo nota adhesiva del sistema Figma */}
                <div className="space-y-2.5 pt-1">
                  {ACCOUNT_BENEFITS.map((b) => {
                    const Icon = b.icon
                    return (
                      <div
                        key={b.title}
                        className="flex items-start gap-3 p-3 rounded-2xl bg-white/[0.06] border border-white/10"
                      >
                        <div
                          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-black"
                          style={{ backgroundColor: b.bg }}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white leading-snug">{b.title}</p>
                          <p className="text-[11px] text-neutral-400 leading-snug mt-0.5">
                            {b.desc}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <p className="relative z-10 text-[11px] text-neutral-400 pt-6 border-t border-white/10">
                Tu visión, nuestro arte digital.
              </p>
            </div>

            {/* Columna Derecha: Formulario limpio sobre lienzo blanco puro */}
            <div className="md:col-span-7 bg-white p-6 sm:p-9 flex flex-col justify-between relative">
              {/* Barra superior del modal */}
              <div className="flex items-center justify-between gap-3">
                <div className="md:hidden">
                  <BzartBrandMark variant="light" showToolBadge={true} size="sm" />
                </div>
                <span className="hidden md:inline-block font-mono-eyebrow text-[10px] text-[#555555]">
                  {mode === 'login' ? 'ACCESO A CUENTA' : 'NUEVO REGISTRO'}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar ventana"
                  className="w-8 h-8 rounded-full border border-[#E6E6E6] hover:border-black hover:bg-[#F7F7F5] text-black flex items-center justify-center transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="my-auto py-5 space-y-5">
                <div>
                  <h2 className="font-heading text-2xl sm:text-[26px] font-bold text-black tracking-[-0.03em] leading-tight">
                    {mode === 'login' ? 'Bienvenido de nuevo' : 'Crea tu cuenta gratis'}
                  </h2>
                  <p className="text-sm text-[#555555] mt-1.5">
                    {mode === 'login'
                      ? 'Ingresa con tu cuenta de Google o con tu correo electrónico.'
                      : 'Empieza en segundos con Google o registra tu correo.'}
                  </p>
                </div>

                {/* BOTÓN DESTACADO DE GOOGLE / GMAIL (SIEMPRE VISIBLE Y ACCESIBLE) */}
                <button
                  type="button"
                  data-testid="google-login-btn"
                  disabled={loading || googleLoading}
                  onClick={handleGoogleLogin}
                  className="w-full h-11 inline-flex items-center justify-center gap-3 px-5 rounded-full border border-[#D4D4D0] bg-white hover:border-black hover:bg-[#F7F7F5] active:scale-[0.99] disabled:opacity-60 text-black text-sm font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all"
                >
                  {googleLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                  ) : (
                    <GoogleIcon className="w-4 h-4 shrink-0" />
                  )}
                  <span>Continuar con Google / Gmail</span>
                </button>

                {/* Separador hairline Figma */}
                <div className="relative flex items-center py-0.5">
                  <div className="flex-1 border-t border-[#E6E6E6]" />
                  <span className="px-3 font-mono-eyebrow text-[10px] text-[#777777]">
                    o con tu correo
                  </span>
                  <div className="flex-1 border-t border-[#E6E6E6]" />
                </div>

                {/* Formulario Correo y Contraseña */}
                <form onSubmit={handleEmailAuth} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1.5">
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="correo@tuempresa.com"
                      className="w-full h-11 rounded-xl border border-[#E6E6E6] bg-[#F7F7F5]/60 px-3.5 text-sm text-black placeholder:text-[#8E8E8A] hover:border-[#CCCCCC] focus:bg-white focus:border-black focus:outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-black mb-1.5">
                      Contraseña
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                        className="w-full h-11 rounded-xl border border-[#E6E6E6] bg-[#F7F7F5]/60 pl-3.5 pr-11 text-sm text-black placeholder:text-[#8E8E8A] hover:border-[#CCCCCC] focus:bg-white focus:border-black focus:outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#666666] hover:text-black transition"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || googleLoading}
                    className="w-full h-11 mt-1 inline-flex items-center justify-center gap-2 px-5 rounded-full bg-black hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-60 text-white text-sm font-semibold transition-all"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <span>{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta gratis'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Mensajes de estado limpios */}
                {message.text && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-medium leading-relaxed border ${
                      message.type === 'success'
                        ? 'bg-[#C8E6CD]/40 border-[#1EA64A]/30 text-black'
                        : message.type === 'info'
                          ? 'bg-[#F4ECD6]/80 border-[#E6D7B2] text-black'
                          : 'bg-[#EFD4D4]/55 border-[#E2A8A8] text-black'
                    }`}
                  >
                    {message.text}
                  </div>
                )}

                {/* Cambio entre Iniciar sesión / Crear cuenta */}
                <p className="text-center text-xs text-[#555555] pt-1">
                  {mode === 'login' ? (
                    <>
                      ¿Aún no tienes cuenta?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signup')
                          setMessage({ type: '', text: '' })
                        }}
                        className="font-semibold text-black underline underline-offset-4 hover:text-[#FF3D8B] transition"
                      >
                        Crear cuenta gratis
                      </button>
                    </>
                  ) : (
                    <>
                      ¿Ya tienes una cuenta?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('login')
                          setMessage({ type: '', text: '' })
                        }}
                        className="font-semibold text-black underline underline-offset-4 hover:text-[#FF3D8B] transition"
                      >
                        Iniciar sesión
                      </button>
                    </>
                  )}
                </p>
              </div>

              {/* Pie discreto */}
              <div className="pt-4 border-t border-[#F1F1F1] flex items-center gap-2 text-[11px] text-[#666666]">
                <ShieldCheck className="w-4 h-4 text-[#1EA64A] shrink-0" />
                <span>
                  El registro es opcional. También puedes usar la herramienta sin cuenta.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
