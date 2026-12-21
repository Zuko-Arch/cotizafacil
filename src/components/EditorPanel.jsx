import React, { useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Building2,
  CheckCircle2,
  ChevronDown,
  Copy,
  ImagePlus,
  ListChecks,
  Palette,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { calculateQuoteTotals, formatMoney } from '../utils/calculations'
import {
  CURRENCIES,
  FONT_OPTIONS,
  PAPER_SIZES,
  TEMPLATES,
  UNIT_SUGGESTIONS,
  createItem,
} from '../utils/constants'
import LogoUploader from './LogoUploader'
import SignaturePad from './SignaturePad'

const SECTION_ACCENTS = {
  design: '#C5B0F4', // Lilac
  business: '#DCEEB1', // Lime
  client: '#F4ECD6', // Cream
  items: '#C8E6CD', // Mint
  taxes: '#F3C9B6', // Coral
}

function AccordionSection({
  domId,
  id,
  title,
  subtitle,
  icon: Icon,
  isOpen,
  onToggle,
  badge,
  children,
}) {
  const accentBg = SECTION_ACCENTS[id] || '#F7F7F5'
  return (
    <div
      id={domId}
      className="scroll-mt-32 rounded-2xl border border-[#E6E6E6] bg-white overflow-hidden transition-colors hover:border-[#CCCCCC]"
    >
      <button
        type="button"
        onClick={() => onToggle(id)}
        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F7F7F5]/70 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-black transition-colors"
            style={{ backgroundColor: isOpen ? accentBg : '#F7F7F5' }}
          >
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-sm font-semibold text-black tracking-[-0.02em]">
                {title}
              </h2>
              {badge && (
                <span className="px-2 py-0.5 rounded-full bg-black text-white text-[10px] font-mono-num font-semibold">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && <p className="text-xs text-[#555555] truncate mt-0.5">{subtitle}</p>}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#666666] shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-black' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-[#F1F1F1] space-y-4">{children}</div>
      )}
    </div>
  )
}

function ToggleSwitch({ checked, onChange, label, hint }) {
  return (
    <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer select-none">
      <div className="min-w-0">
        <span className="block text-xs font-semibold text-black">{label}</span>
        {hint && <span className="block text-[11px] text-[#666666]">{hint}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-black' : 'bg-[#DCDCD8]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition mt-0.5 ${
            checked ? 'translate-x-4 ml-0.5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </label>
  )
}

export default function EditorPanel({
  quote,
  profile,
  services,
  clients,
  onUpdateQuote,
  onUpdateBusiness,
  onUpdateDesign,
  onSaveServiceToCatalog,
  onSaveClientToDirectory,
  onBumpFolio,
}) {
  const [openSections, setOpenSections] = useState({
    design: true,
    business: false,
    client: true,
    items: true,
    taxes: false,
  })
  const [selectedServiceId, setSelectedServiceId] = useState('')
  const [savedNotice, setSavedNotice] = useState('')

  const totals = calculateQuoteTotals(quote)
  const currency = profile?.design?.currency || 'USD'
  const showDecimals = profile?.design?.showDecimals !== false
  const fmt = (val) => formatMoney(val, currency, showDecimals)

  const toggleSection = (id) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const jumpToSection = (id) => {
    setOpenSections((prev) => ({ ...prev, [id]: true }))
    requestAnimationFrame(() => {
      const el = document.getElementById(`sec-${id}`)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const flashNotice = (msg) => {
    setSavedNotice(msg)
    setTimeout(() => setSavedNotice(''), 2500)
  }

  // Indicadores de completitud para la barra de salto rápido
  const quickNavItems = [
    {
      id: 'design',
      label: 'Marca',
      done: Boolean(profile.design.logoDataUrl || profile.design.primaryColor),
      active: openSections.design,
    },
    {
      id: 'business',
      label: 'Emisor',
      done: Boolean(profile.business.name?.trim()),
      active: openSections.business,
    },
    {
      id: 'client',
      label: 'Cliente',
      done: Boolean(quote.client?.name?.trim()),
      active: openSections.client,
    },
    {
      id: 'items',
      label: `Conceptos (${quote.items.length})`,
      done: quote.items.some((i) => i.description?.trim() && Number(i.unitPrice) > 0),
      active: openSections.items,
    },
    {
      id: 'taxes',
      label: 'Ajustes',
      done: false,
      active: openSections.taxes,
    },
  ]

  // Gestión de ítems
  const updateItem = (itemId, patch) => {
    onUpdateQuote({
      items: quote.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
    })
  }

  const addNewItem = () => {
    onUpdateQuote({
      items: [
        ...quote.items,
        createItem({
          unit: quote.unitColumnLabel || 'Unidad',
          taxRate: quote.globalTaxRate ?? 13,
        }),
      ],
    })
  }

  const duplicateItem = (item) => {
    const idx = quote.items.findIndex((i) => i.id === item.id)
    const copy = createItem({ ...item, id: undefined })
    const next = [...quote.items]
    next.splice(idx + 1, 0, copy)
    onUpdateQuote({ items: next })
  }

  const moveItem = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= quote.items.length) return
    const next = [...quote.items]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    onUpdateQuote({ items: next })
  }

  const removeItem = (itemId) => {
    if (quote.items.length <= 1) {
      onUpdateQuote({ items: [createItem({ taxRate: quote.globalTaxRate ?? 13 })] })
      return
    }
    onUpdateQuote({ items: quote.items.filter((i) => i.id !== itemId) })
  }

  const handleItemThumbnail = (itemId, file) => {
    if (!file || file.size > 1.5 * 1024 * 1024) return
    const reader = new FileReader()
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        updateItem(itemId, { thumbnail: e.target.result })
      }
    }
    reader.readAsDataURL(file)
  }

  const insertFromCatalog = () => {
    const found = services.find((s) => s.id === selectedServiceId)
    if (!found) return
    onUpdateQuote({
      items: [
        ...quote.items,
        createItem({
          description: found.description,
          details: found.details || '',
          unit: found.unit || 'Unidad',
          quantity: 1,
          unitPrice: Number(found.unitPrice) || 0,
          taxRate:
            found.taxRate !== undefined && found.taxRate !== null
              ? Number(found.taxRate)
              : (quote.globalTaxRate ?? 13),
        }),
      ],
    })
    setSelectedServiceId('')
    flashNotice('Servicio insertado desde tu catálogo.')
  }

  const handleCurrencyChange = (newCode) => {
    onUpdateDesign({ currency: newCode })
    const meta = CURRENCIES.find((c) => c.code === newCode)
    if (meta) {
      onUpdateQuote({
        globalTaxName: meta.defaultTaxName,
        globalTaxRate: meta.defaultTaxRate,
      })
    }
  }

  const updateToggle = (key, value) => {
    onUpdateQuote({
      toggles: {
        ...quote.toggles,
        [key]: value,
      },
    })
  }

  const inputCls =
    'w-full rounded-xl border border-[#E6E6E6] bg-[#F7F7F5]/60 px-3 py-2 text-xs text-black placeholder:text-[#8E8E8A] hover:border-[#CCCCCC] focus:bg-white focus:border-black focus:outline-none transition'
  const labelCls = 'block text-[11px] font-semibold text-black mb-1'

  return (
    <div className="space-y-3.5">
      {/* Barra rápida de navegación por secciones (estilo píldora Figma) */}
      <nav
        aria-label="Navegación rápida de secciones"
        className="sticky top-[57px] lg:top-0 z-20 -mx-1 px-1 py-2.5 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-[#E6E6E6] flex items-center gap-1.5 overflow-x-auto no-scrollbar"
      >
        {quickNavItems.map((nav) => (
          <button
            key={nav.id}
            type="button"
            onClick={() => jumpToSection(nav.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all shrink-0 border ${
              nav.active
                ? 'bg-black border-black text-white font-semibold'
                : 'bg-white border-[#E6E6E6] text-[#555555] font-medium hover:text-black hover:border-black/40'
            }`}
          >
            {nav.done ? (
              <CheckCircle2
                className={`w-3.5 h-3.5 shrink-0 ${nav.active ? 'text-[#DCEEB1]' : 'text-[#1EA64A]'}`}
              />
            ) : (
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  nav.active ? 'bg-[#C5B0F4]' : 'bg-[#D4D4D0]'
                }`}
              />
            )}
            <span>{nav.label}</span>
          </button>
        ))}
      </nav>

      {savedNotice && (
        <div className="sticky top-12 z-20 rounded-full bg-black text-white px-4 py-2 text-xs font-medium shadow-lg flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#DCEEB1] shrink-0" />
          {savedNotice}
        </div>
      )}

      {/* 1. DISEÑO Y MARCA */}
      <AccordionSection
        domId="sec-design"
        id="design"
        title="Diseño y Marca"
        subtitle="Logotipo, colores automáticos, plantilla, moneda y firma"
        icon={Palette}
        isOpen={openSections.design}
        onToggle={toggleSection}
      >
        <LogoUploader design={profile.design} onUpdateDesign={onUpdateDesign} />

        {/* 4 Plantillas */}
        <div>
          <label className={labelCls}>Plantilla visual</label>
          <div className="grid grid-cols-2 gap-2">
            {TEMPLATES.map((tpl) => {
              const active = profile.design.template === tpl.id
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onUpdateDesign({ template: tpl.id })}
                  className={`p-3 rounded-xl border text-left transition ${
                    active
                      ? 'border-black bg-[#F7F7F5] ring-1 ring-black'
                      : 'border-[#E6E6E6] bg-white hover:border-[#BBBBBB]'
                  }`}
                >
                  <p className="text-xs font-semibold text-black">{tpl.name}</p>
                  <p className="text-[10px] text-[#555555] mt-0.5 leading-snug">
                    {tpl.description}
                  </p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Tipografía y Tamaño de Hoja */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelCls}>Tipografía</label>
            <select
              value={profile.design.font}
              onChange={(e) => onUpdateDesign({ font: e.target.value })}
              className={inputCls}
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Tamaño de hoja</label>
            <select
              value={profile.design.paperSize}
              onChange={(e) => onUpdateDesign({ paperSize: e.target.value })}
              className={inputCls}
            >
              {Object.values(PAPER_SIZES).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Moneda y Decimales */}
        <div className="grid grid-cols-12 gap-2.5 items-end">
          <div className="col-span-8">
            <label className={labelCls}>Moneda (20 divisas)</label>
            <select
              value={profile.design.currency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className={inputCls}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} — {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-4">
            <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer h-[32px]">
              <input
                type="checkbox"
                checked={profile.design.showDecimals !== false}
                onChange={(e) => onUpdateDesign({ showDecimals: e.target.checked })}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-[11px] font-semibold text-slate-700">Decimales</span>
            </label>
          </div>
        </div>

        <SignaturePad design={profile.design} onUpdateDesign={onUpdateDesign} />
      </AccordionSection>

      {/* 2. MI NEGOCIO */}
      <AccordionSection
        domId="sec-business"
        id="business"
        title="Mi Negocio (Emisor)"
        subtitle={profile.business.name || 'Datos de tu empresa o marca'}
        icon={Building2}
        isOpen={openSections.business}
        onToggle={toggleSection}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>Nombre de tu empresa o negocio</label>
            <input
              type="text"
              value={profile.business.name}
              onChange={(e) => onUpdateBusiness({ name: e.target.value })}
              placeholder="Nombre de tu empresa"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Etiqueta fiscal (editable)</label>
            <input
              type="text"
              value={profile.business.taxIdLabel}
              onChange={(e) => onUpdateBusiness({ taxIdLabel: e.target.value })}
              placeholder="NIT / DUI / RFC / RUC / CIF"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Número fiscal</label>
            <input
              type="text"
              value={profile.business.taxId}
              onChange={(e) => onUpdateBusiness({ taxId: e.target.value })}
              placeholder="Número de identificación fiscal"
              className={`${inputCls} font-mono-num`}
            />
          </div>

          <div>
            <label className={labelCls}>Correo electrónico</label>
            <input
              type="email"
              value={profile.business.email}
              onChange={(e) => onUpdateBusiness({ email: e.target.value })}
              placeholder="correo@tuempresa.com"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Teléfono / WhatsApp</label>
            <input
              type="text"
              value={profile.business.phone}
              onChange={(e) => onUpdateBusiness({ phone: e.target.value })}
              placeholder="Teléfono de contacto"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Sitio web (opcional)</label>
            <input
              type="text"
              value={profile.business.website}
              onChange={(e) => onUpdateBusiness({ website: e.target.value })}
              placeholder="www.tuempresa.com"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Dirección</label>
            <input
              type="text"
              value={profile.business.address}
              onChange={(e) => onUpdateBusiness({ address: e.target.value })}
              placeholder="Dirección de tu empresa"
              className={inputCls}
            />
          </div>
        </div>
      </AccordionSection>

      {/* 3. CLIENTE Y METADATOS */}
      <AccordionSection
        domId="sec-client"
        id="client"
        title="Cliente y Metadatos"
        subtitle={`${quote.folio} · ${quote.client?.name || 'Datos del destinatario y vigencia'}`}
        icon={Users}
        isOpen={openSections.client}
        onToggle={toggleSection}
      >
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12">
            <label className={labelCls}>Título del proyecto o asunto</label>
            <input
              type="text"
              value={quote.projectTitle}
              onChange={(e) => onUpdateQuote({ projectTitle: e.target.value })}
              placeholder="Título o asunto de la cotización"
              className={inputCls}
            />
          </div>

          <div className="col-span-5">
            <label className={labelCls}>Folio / Número</label>
            <div className="flex gap-1">
              <input
                type="text"
                value={quote.folio}
                onChange={(e) => onUpdateQuote({ folio: e.target.value })}
                className={`${inputCls} font-mono-num font-semibold`}
              />
              <button
                type="button"
                onClick={onBumpFolio}
                title="Generar siguiente folio correlativo"
                className="px-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-700 shrink-0"
              >
                +1
              </button>
            </div>
          </div>

          <div className="col-span-4">
            <label className={labelCls}>Fecha emisión</label>
            <input
              type="date"
              value={quote.date}
              onChange={(e) => onUpdateQuote({ date: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="col-span-3">
            <label className={labelCls}>Validez (días)</label>
            <input
              type="number"
              min="0"
              value={quote.validityDays}
              onChange={(e) => onUpdateQuote({ validityDays: Number(e.target.value) || 0 })}
              className={`${inputCls} font-mono-num`}
            />
          </div>
        </div>

        {/* Selector de clientes frecuentes */}
        {clients.length > 0 && (
          <div className="pt-1">
            <label className={labelCls}>Cargar cliente frecuente guardado</label>
            <select
              defaultValue=""
              onChange={(e) => {
                const chosen = clients.find((c) => c.id === e.target.value)
                if (chosen) {
                  onUpdateQuote({
                    client: {
                      name: chosen.name || '',
                      contactPerson: chosen.contactPerson || '',
                      taxId: chosen.taxId || '',
                      email: chosen.email || '',
                      phone: chosen.phone || '',
                      address: chosen.address || '',
                    },
                  })
                }
              }}
              className={inputCls}
            >
              <option value="">Seleccionar cliente guardado...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.contactPerson ? `(${c.contactPerson})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Cliente o empresa</label>
            <input
              type="text"
              value={quote.client?.name || ''}
              onChange={(e) =>
                onUpdateQuote({ client: { ...quote.client, name: e.target.value } })
              }
              placeholder="Nombre del cliente o empresa"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Persona de contacto</label>
            <input
              type="text"
              value={quote.client?.contactPerson || ''}
              onChange={(e) =>
                onUpdateQuote({ client: { ...quote.client, contactPerson: e.target.value } })
              }
              placeholder="Nombre de la persona de contacto"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>ID Fiscal del cliente (opcional)</label>
            <input
              type="text"
              value={quote.client?.taxId || ''}
              onChange={(e) =>
                onUpdateQuote({ client: { ...quote.client, taxId: e.target.value } })
              }
              placeholder="NIT / RFC / RUC"
              className={`${inputCls} font-mono-num`}
            />
          </div>

          <div>
            <label className={labelCls}>Teléfono / WhatsApp del cliente</label>
            <input
              type="text"
              value={quote.client?.phone || ''}
              onChange={(e) =>
                onUpdateQuote({ client: { ...quote.client, phone: e.target.value } })
              }
              placeholder="Teléfono del cliente"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Correo del cliente</label>
            <input
              type="email"
              value={quote.client?.email || ''}
              onChange={(e) =>
                onUpdateQuote({ client: { ...quote.client, email: e.target.value } })
              }
              placeholder="correo@cliente.com"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Dirección del cliente</label>
            <input
              type="text"
              value={quote.client?.address || ''}
              onChange={(e) =>
                onUpdateQuote({ client: { ...quote.client, address: e.target.value } })
              }
              placeholder="Dirección del cliente (opcional)"
              className={inputCls}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!quote.client?.name?.trim()) return
            onSaveClientToDirectory(quote.client)
            flashNotice(`Cliente "${quote.client.name}" guardado en tus clientes frecuentes.`)
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-black hover:underline underline-offset-4"
        >
          <UserCheck className="w-3.5 h-3.5" />
          Guardar este cliente para futuras cotizaciones
        </button>
      </AccordionSection>

      {/* 4. CONCEPTOS DINÁMICOS */}
      <AccordionSection
        domId="sec-items"
        id="items"
        title="Conceptos y Partidas"
        subtitle="Servicios, cantidades, precios unitarios y extras opcionales"
        icon={ListChecks}
        badge={`${quote.items.length}`}
        isOpen={openSections.items}
        onToggle={toggleSection}
      >
        {/* Columna de unidad renombrable + Insertar desde Mis Servicios Frecuentes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50/90 border border-slate-200/80">
          <div>
            <label className={labelCls}>Columna de unidad (renombrable)</label>
            <input
              type="text"
              value={quote.unitColumnLabel || 'Unidad'}
              onChange={(e) => onUpdateQuote({ unitColumnLabel: e.target.value })}
              placeholder="Unidad, Horas, m², SKU..."
              className={inputCls}
            />
            <div className="flex flex-wrap gap-1 mt-1.5">
              {UNIT_SUGGESTIONS.slice(0, 5).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onUpdateQuote({ unitColumnLabel: u })}
                  className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-medium text-slate-600 hover:border-blue-400 hover:text-blue-700 transition"
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>Insertar desde "Mis Servicios Frecuentes"</label>
            <div className="flex gap-1.5">
              <select
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className={inputCls}
              >
                <option value="">Elegir servicio guardado...</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.description} ({s.unitPrice})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={insertFromCatalog}
                disabled={!selectedServiceId}
                className="px-3 py-1.5 rounded-full bg-black disabled:bg-[#CCCCCC] text-white text-xs font-semibold shrink-0 hover:bg-neutral-800 transition"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Lista de ítems con importe en vivo por fila */}
        <div className="space-y-3">
          {totals.computedItems.map((item, idx) => (
            <div
              key={item.id}
              className={`p-3 rounded-xl border space-y-2.5 transition-colors ${
                item.isOptional
                  ? 'border-amber-200 bg-amber-50/60'
                  : 'border-slate-200/80 bg-slate-50/60 hover:bg-white'
              }`}
            >
              {/* Barra superior del concepto con subtotal tabular en vivo */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11px] font-mono-num font-bold text-slate-500">
                    #{idx + 1}
                  </span>
                  {item.isOptional && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                      Opcional · Excluido del total
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`font-mono-num text-xs font-bold mr-1 ${
                      item.isOptional ? 'text-amber-800' : 'text-slate-900'
                    }`}
                  >
                    {fmt(item.lineTotal)}
                  </span>

                  <div className="flex items-center gap-0.5 border-l border-slate-200 pl-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!item.description.trim()) return
                        onSaveServiceToCatalog(item)
                        flashNotice(`"${item.description}" guardado en Mis Servicios Frecuentes.`)
                      }}
                      title="Guardar en Mis Servicios Frecuentes"
                      className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      title="Subir"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === quote.items.length - 1}
                      title="Bajar"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateItem(item)}
                      title="Duplicar concepto"
                      className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      title="Eliminar concepto"
                      className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Descripción + Foto miniatura opcional */}
              <div className="flex items-start gap-2">
                <div className="shrink-0">
                  {item.thumbnail ? (
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-slate-200 group bg-white">
                      <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => updateItem(item.id, { thumbnail: '' })}
                        className="absolute inset-0 bg-slate-900/60 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
                        title="Quitar foto"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label
                      title="Agregar foto miniatura opcional"
                      className="w-12 h-12 rounded-lg border border-dashed border-slate-300 bg-white hover:border-blue-400 hover:text-blue-600 text-slate-400 flex flex-col items-center justify-center cursor-pointer transition"
                    >
                      <ImagePlus className="w-4 h-4" />
                      <span className="text-[9px] mt-0.5">Foto</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          handleItemThumbnail(item.id, e.target.files?.[0])
                          e.target.value = ''
                        }}
                      />
                    </label>
                  )}
                </div>

                <div className="flex-1 space-y-1.5">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    placeholder="Nombre del producto o servicio"
                    className={`${inputCls} font-semibold`}
                  />
                  <textarea
                    rows={2}
                    value={item.details}
                    onChange={(e) => updateItem(item.id, { details: e.target.value })}
                    placeholder="Detalle o entregables (opcional)"
                    className={`${inputCls} resize-none`}
                  />
                </div>
              </div>

              {/* Campos numéricos con tabular-nums */}
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-3">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-0.5">
                    {quote.unitColumnLabel || 'Unidad'}
                  </label>
                  <input
                    type="text"
                    value={item.unit}
                    onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-0.5">
                    Cant.
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })
                    }
                    className={`${inputCls} font-mono-num text-center`}
                  />
                </div>
                <div className={quote.taxMode === 'item' ? 'col-span-3' : 'col-span-4'}>
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-0.5">
                    Precio Unit.
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateItem(item.id, { unitPrice: parseFloat(e.target.value) || 0 })
                    }
                    className={`${inputCls} font-mono-num text-right`}
                  />
                </div>
                <div className={quote.taxMode === 'item' ? 'col-span-2' : 'col-span-3'}>
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-0.5">
                    Desc. %
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={item.discountPercent}
                    onChange={(e) =>
                      updateItem(item.id, { discountPercent: parseFloat(e.target.value) || 0 })
                    }
                    className={`${inputCls} font-mono-num text-right`}
                  />
                </div>
                {quote.taxMode === 'item' && (
                  <div className="col-span-2">
                    <label className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-0.5">
                      Imp. %
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="any"
                      value={item.taxRate}
                      onChange={(e) =>
                        updateItem(item.id, { taxRate: parseFloat(e.target.value) || 0 })
                      }
                      className={`${inputCls} font-mono-num text-right`}
                    />
                  </div>
                )}
              </div>

              {/* Checkbox Opcional / Extra */}
              <label className="inline-flex items-center gap-2 pt-0.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(item.isOptional)}
                  onChange={(e) => updateItem(item.id, { isOptional: e.target.checked })}
                  className="rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                />
                <span className="text-[11px] font-medium text-amber-900">
                  Marcar como Opcional / Extra (se muestra al cliente, pero NO suma al total)
                </span>
              </label>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addNewItem}
          className="w-full py-2.5 rounded-full border border-dashed border-black/30 hover:border-black hover:bg-[#F7F7F5] text-black text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Agregar concepto
        </button>
      </AccordionSection>

      {/* 5. IMPUESTOS Y TOGGLES */}
      <AccordionSection
        domId="sec-taxes"
        id="taxes"
        title="Impuestos y Secciones"
        subtitle="Impuestos, descuentos, envío, condiciones y firma"
        icon={SlidersHorizontal}
        isOpen={openSections.taxes}
        onToggle={toggleSection}
      >
        {/* Modo de impuesto */}
        <div>
          <label className={labelCls}>Modo de impuestos</label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'global', label: 'Impuesto Global' },
              { id: 'item', label: 'Por Renglón' },
              { id: 'none', label: 'Sin Impuesto' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onUpdateQuote({ taxMode: m.id })}
                className={`py-2 px-2 rounded-full text-[11px] font-semibold border transition ${
                  quote.taxMode === m.id
                    ? 'border-black bg-black text-white'
                    : 'border-[#E6E6E6] bg-white text-[#555555] hover:border-black/40 hover:text-black'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {quote.taxMode === 'global' && (
            <div className="grid grid-cols-2 gap-2.5 mt-2.5">
              <div>
                <label className={labelCls}>Nombre del impuesto</label>
                <input
                  type="text"
                  value={quote.globalTaxName}
                  onChange={(e) => onUpdateQuote({ globalTaxName: e.target.value })}
                  placeholder="IVA, IGV, ITBIS..."
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Porcentaje (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={quote.globalTaxRate}
                  onChange={(e) =>
                    onUpdateQuote({ globalTaxRate: parseFloat(e.target.value) || 0 })
                  }
                  className={`${inputCls} font-mono-num`}
                />
              </div>
            </div>
          )}
        </div>

        {/* Toggles de secciones opcionales */}
        <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
          <div className="py-1.5">
            <ToggleSwitch
              checked={Boolean(quote.toggles?.showGlobalDiscount)}
              onChange={(v) => updateToggle('showGlobalDiscount', v)}
              label="Descuento Global"
              hint="Aplica un descuento sobre el subtotal"
            />
            {quote.toggles?.showGlobalDiscount && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <select
                  value={quote.globalDiscountType || 'percent'}
                  onChange={(e) => onUpdateQuote({ globalDiscountType: e.target.value })}
                  className={inputCls}
                >
                  <option value="percent">Porcentaje (%)</option>
                  <option value="fixed">Monto fijo</option>
                </select>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={quote.globalDiscountValue}
                  onChange={(e) =>
                    onUpdateQuote({ globalDiscountValue: parseFloat(e.target.value) || 0 })
                  }
                  className={`${inputCls} font-mono-num`}
                />
              </div>
            )}
          </div>

          <div className="py-1.5">
            <ToggleSwitch
              checked={Boolean(quote.toggles?.showShipping)}
              onChange={(v) => updateToggle('showShipping', v)}
              label="Costo de Envío / Logística"
            />
            {quote.toggles?.showShipping && (
              <input
                type="number"
                min="0"
                step="any"
                value={quote.shippingAmount}
                onChange={(e) =>
                  onUpdateQuote({ shippingAmount: parseFloat(e.target.value) || 0 })
                }
                placeholder="Monto de envío"
                className={`${inputCls} font-mono-num mt-2`}
              />
            )}
          </div>

          <div className="py-1.5">
            <ToggleSwitch
              checked={Boolean(quote.toggles?.showPaymentTerms)}
              onChange={(v) => updateToggle('showPaymentTerms', v)}
              label="Condiciones de Pago"
            />
            {quote.toggles?.showPaymentTerms && (
              <textarea
                rows={2}
                value={quote.paymentTerms}
                onChange={(e) => onUpdateQuote({ paymentTerms: e.target.value })}
                placeholder="Condiciones de pago (anticipo, plazos o formas de pago)"
                className={`${inputCls} mt-2`}
              />
            )}
          </div>

          <div className="py-1.5">
            <ToggleSwitch
              checked={Boolean(quote.toggles?.showDeliveryTime)}
              onChange={(v) => updateToggle('showDeliveryTime', v)}
              label="Tiempo de Entrega"
            />
            {quote.toggles?.showDeliveryTime && (
              <textarea
                rows={2}
                value={quote.deliveryTime}
                onChange={(e) => onUpdateQuote({ deliveryTime: e.target.value })}
                placeholder="Tiempo estimado de entrega"
                className={`${inputCls} mt-2`}
              />
            )}
          </div>

          <div className="py-1.5">
            <ToggleSwitch
              checked={Boolean(quote.toggles?.showBankInfo)}
              onChange={(v) => updateToggle('showBankInfo', v)}
              label="Datos Bancarios"
            />
            {quote.toggles?.showBankInfo && (
              <textarea
                rows={2}
                value={quote.bankInfo}
                onChange={(e) => onUpdateQuote({ bankInfo: e.target.value })}
                placeholder="Banco, tipo de cuenta, número de cuenta y titular"
                className={`${inputCls} mt-2`}
              />
            )}
          </div>

          <div className="py-1.5">
            <ToggleSwitch
              checked={Boolean(quote.toggles?.showNotes)}
              onChange={(v) => updateToggle('showNotes', v)}
              label="Notas Adicionales"
            />
            {quote.toggles?.showNotes && (
              <textarea
                rows={2}
                value={quote.notes}
                onChange={(e) => onUpdateQuote({ notes: e.target.value })}
                placeholder="Notas, garantías o alcances adicionales"
                className={`${inputCls} mt-2`}
              />
            )}
          </div>

          <div className="py-1.5">
            <ToggleSwitch
              checked={Boolean(quote.toggles?.showSignature)}
              onChange={(v) => updateToggle('showSignature', v)}
              label="Bloque de Firma y Aceptación"
              hint="Muestra tu firma digital y línea de aceptación del cliente"
            />
          </div>
        </div>
      </AccordionSection>
    </div>
  )
}
