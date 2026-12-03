// === src/components/reminders/ReminderForm.jsx ===
// ACTUALIZADO — layout 2 columnas en desktop, hora 24h, UX pulida

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import BottomSheet   from '../ui/BottomSheet'
import CategoryIcon, { CATEGORY_COLORS } from '../ui/CategoryIcon'
import { PRIORITY_COLORS, PRIORITY_LABELS } from '../ui/PriorityBar'
import { CATEGORY_LABELS } from '../ui/CategoryBadge'

const CATEGORIES = ['personal', 'estudios', 'trabajo', 'salud', 'otro']
const PRIORITIES = ['alta', 'media', 'baja']

function toLocalDateString(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getOffsetDate(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return toLocalDateString(d)
}

const DATE_SHORTCUTS = [
  { label: 'Hoy',          getValue: () => toLocalDateString()  },
  { label: 'Mañana',       getValue: () => getOffsetDate(1)     },
  { label: 'En 3 días',    getValue: () => getOffsetDate(3)     },
  { label: 'Próx. semana', getValue: () => getOffsetDate(7)     },
]

function getActiveShortcut(dateStr) {
  return DATE_SHORTCUTS.findIndex(s => s.getValue() === dateStr)
}

function getDefaultForm(reminder) {
  if (reminder) {
    return {
      title:    reminder.title,
      date:     reminder.date,
      time:     reminder.time ?? '',
      allDay:   !reminder.time,
      category: reminder.category,
      priority: reminder.priority,
      note:     reminder.note ?? '',
    }
  }
  return {
    title:    '',
    date:     toLocalDateString(),
    time:     '',
    allDay:   true,   // Por defecto: todo el día. El usuario activa la hora si la necesita
    category: 'personal',
    priority: 'media',
    note:     '',
  }
}


/*
  TimePicker24h — selector de hora propio en formato 24h.
  Razón: input[type="time"] en Chrome Windows renderiza en 12h
  con "--:-- --" cuando está vacío, ignorando la configuración
  regional del sistema. Con dos selects propios controlamos
  exactamente lo que se muestra en cualquier browser y SO.
*/
const HOURS   = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']

function TimePicker24h({ value, onChange }) {
  // value es "HH:MM" o ""
  const [hh, mm] = value ? value.split(':') : ['', '']

  const selectStyle = {
    flex: 1,
    padding: '10px 12px',
    borderRadius: '12px',
    fontSize: '15px',
    fontFamily: '"JetBrains Mono", monospace',
    fontWeight: 500,
    backgroundColor: 'var(--kairo-surface)',
    color: 'var(--kairo-text)',
    border: '1px solid var(--kairo-border)',
    cursor: 'pointer',
    outline: 'none',
    appearance: 'none',
    WebkitAppearance: 'none',
    textAlign: 'center',
    transition: 'border-color 0.15s',
    // Colores de la lista desplegable del select — hereda del sistema
    colorScheme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  }

  function handleHour(e) {
    const h = e.target.value
    const m = mm || '00'
    onChange(h ? `${h}:${m}` : '')
  }

  function handleMinute(e) {
    const m = e.target.value
    const h = hh || '00'
    onChange(m !== undefined ? `${h}:${m}` : '')
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      {/* Horas */}
      <select
        value={hh}
        onChange={handleHour}
        style={selectStyle}
        aria-label="Hora"
      >
        <option value="" disabled>HH</option>
        {HOURS.map(h => (
          <option key={h} value={h}>{h}</option>
        ))}
      </select>

      {/* Separador */}
      <span style={{
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: '18px', fontWeight: 600,
        color: 'var(--kairo-muted)',
        flexShrink: 0, lineHeight: 1,
      }}>
        :
      </span>

      {/* Minutos */}
      <select
        value={mm}
        onChange={handleMinute}
        style={selectStyle}
        aria-label="Minutos"
      >
        <option value="" disabled>MM</option>
        {MINUTES.map(m => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>
    </div>
  )
}

// Textarea auto-expandible
function AutoTextarea({ value, onChange, placeholder, maxLength }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current) return
    ref.current.style.height = 'auto'
    ref.current.style.height = `${ref.current.scrollHeight}px`
  }, [value])

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      maxLength={maxLength}
      rows={2}
      style={{ minHeight: '72px', resize: 'none', overflow: 'hidden' }}
      className="
        w-full px-4 py-3 rounded-xl text-sm
        bg-kairo-surface dark:bg-kairo-dark-surface
        border border-kairo-border dark:border-kairo-dark-border
        text-kairo-text dark:text-kairo-dark-text
        placeholder:text-kairo-muted dark:placeholder:text-kairo-dark-muted
        focus:outline-none focus:border-kairo-green dark:focus:border-kairo-dark-green
        transition-colors duration-150
      "
    />
  )
}

// Label de sección uniforme
function FieldLabel({ children }) {
  return (
    <p className="text-[11px] font-bold uppercase tracking-widest text-kairo-muted dark:text-kairo-dark-muted mb-2">
      {children}
    </p>
  )
}

export default function ReminderForm({ open, onClose, onSave, reminder = null, initialDate = null }) {
  const [form,   setForm]   = useState(() => getDefaultForm(reminder))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const titleRef   = useRef(null)
  const isEditMode = !!reminder

  useEffect(() => {
    if (open) {
      const base = getDefaultForm(reminder)
      if (initialDate && !reminder) base.date = initialDate
      setForm(base)
      setErrors({})
      setSaving(false)
      setTimeout(() => titleRef.current?.focus(), 180)
    }
  }, [open, reminder, initialDate])

  const set = useCallback((key, value) => {
    setForm(prev => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: null }))
  }, [errors])

  function validate() {
    const errs = {}
    if (!form.title.trim()) errs.title = 'El título es obligatorio'
    if (!form.date)          errs.date  = 'La fecha es obligatoria'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSave() {
    if (saving || !validate()) return
    setSaving(true)
    try {
      const saved = await onSave({
        title:    form.title.trim(),
        date:     form.date,
        time:     form.allDay ? null : (form.time || null),
        category: form.category,
        priority: form.priority,
        note:     form.note.trim() || null,
      })
      if (saved) onClose()
    } finally {
      setSaving(false)
    }
  }

  const activeShortcut = getActiveShortcut(form.date)

  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="px-6 pt-5 pb-10">

        {/* ── Cabecera ─────────────────────────────────────── */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl text-kairo-text dark:text-kairo-dark-text">
            {isEditMode ? 'Editar recordatorio' : 'Nuevo recordatorio'}
          </h2>
          <button
            type="button" onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full focus-visible:outline-none"
            style={{ backgroundColor: 'var(--kairo-elevated)', color: 'var(--kairo-muted)' }}
            aria-label="Cerrar"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/*
          En desktop (modal de 560px): layout de 2 columnas.
          En móvil: una sola columna.
          Usamos CSS grid con media query inline vía clase Tailwind.
        */}
        <div className="flex flex-col gap-5">

          {/* ── Título — siempre full width ───────────────── */}
          <div>
            <FieldLabel>Título</FieldLabel>
            <input
              ref={titleRef}
              type="text"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="¿Qué tienes que hacer?"
              maxLength={60}
              className="
                w-full px-4 py-3 rounded-xl text-sm font-medium
                bg-kairo-surface dark:bg-kairo-dark-surface
                border border-kairo-border dark:border-kairo-dark-border
                text-kairo-text dark:text-kairo-dark-text
                placeholder:text-kairo-muted dark:placeholder:text-kairo-dark-muted
                focus:outline-none focus:border-kairo-green
                transition-colors duration-150
              "
              style={{ borderColor: errors.title ? 'var(--kairo-alta)' : undefined }}
            />
            {errors.title && <p className="text-xs text-kairo-alta mt-1">{errors.title}</p>}
          </div>

          {/* ── Fila: Fecha + Hora en desktop ────────────── */}
          <div className="grid gap-5" style={{ gridTemplateColumns: '1fr 1fr' }}>

            {/* Fecha */}
            <div>
              <FieldLabel>Fecha</FieldLabel>
              <div className="flex gap-1.5 flex-wrap mb-2">
                {DATE_SHORTCUTS.map((s, i) => (
                  <motion.button
                    key={s.label} type="button"
                    onClick={() => set('date', s.getValue())}
                    whileTap={{ scale: 0.93 }}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors duration-150 focus-visible:outline-none flex-shrink-0"
                    style={{
                      backgroundColor: activeShortcut === i
                        ? 'color-mix(in srgb, var(--kairo-green) 14%, transparent)'
                        : 'var(--kairo-elevated)',
                      borderColor: activeShortcut === i ? 'var(--kairo-green)' : 'var(--kairo-border)',
                      color: activeShortcut === i ? 'var(--kairo-green)' : 'var(--kairo-muted)',
                    }}
                  >
                    {s.label}
                  </motion.button>
                ))}
              </div>
              <input
                type="date"
                value={form.date}
                onChange={e => set('date', e.target.value)}
                className="
                  w-full px-4 py-3 rounded-xl text-sm
                  bg-kairo-surface dark:bg-kairo-dark-surface
                  border border-kairo-border dark:border-kairo-dark-border
                  text-kairo-text dark:text-kairo-dark-text
                  focus:outline-none focus:border-kairo-green
                  transition-colors duration-150
                "
                style={{ borderColor: errors.date ? 'var(--kairo-alta)' : undefined }}
              />
              {errors.date && <p className="text-xs text-kairo-alta mt-1">{errors.date}</p>}
            </div>

            {/* Hora */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <FieldLabel>Hora</FieldLabel>
                {/* Toggle todo el día */}
                <button
                  type="button"
                  onClick={() => set('allDay', !form.allDay)}
                  className="flex items-center gap-1.5 text-[11px] font-semibold focus-visible:outline-none mb-2"
                  style={{ color: form.allDay ? 'var(--kairo-green)' : 'var(--kairo-muted)' }}
                >
                  <div
                    className="w-8 h-4 rounded-full relative transition-colors duration-200 flex-shrink-0"
                    style={{ backgroundColor: form.allDay ? 'var(--kairo-green)' : 'var(--kairo-border)' }}
                  >
                    <motion.div
                      className="absolute top-0.5 w-3 h-3 rounded-full bg-white"
                      animate={{ x: form.allDay ? 18 : 2 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    />
                  </div>
                  Todo el día
                </button>
              </div>

              <AnimatePresence mode="wait">
                {form.allDay ? (
                  <motion.div
                    key="allday"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    className="w-full px-4 py-3 rounded-xl text-sm flex items-center"
                    style={{
                      backgroundColor: 'var(--kairo-elevated)',
                      border: '1px solid var(--kairo-border)',
                      color: 'var(--kairo-muted)',
                      minHeight: '48px',
                    }}
                  >
                    Sin hora específica
                  </motion.div>
                ) : (
                  <motion.div
                    key="time"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                  >
                    <TimePicker24h
                      value={form.time}
                      onChange={val => set('time', val)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── Categoría ────────────────────────────────── */}
          <div>
            <FieldLabel>Categoría</FieldLabel>
            <div className="grid grid-cols-5 gap-2">
              {CATEGORIES.map(cat => {
                const active = form.category === cat
                const color  = CATEGORY_COLORS[cat]
                return (
                  <motion.button
                    key={cat} type="button"
                    onClick={() => set('category', cat)}
                    whileTap={{ scale: 0.93 }}
                    className="flex flex-col items-center gap-2 py-3 rounded-xl border transition-colors duration-150 focus-visible:outline-none"
                    style={{
                      backgroundColor: active
                        ? `color-mix(in srgb, ${color} 14%, transparent)`
                        : 'var(--kairo-surface)',
                      borderColor: active ? color : 'var(--kairo-border)',
                    }}
                    aria-pressed={active}
                    aria-label={CATEGORY_LABELS[cat]}
                  >
                    <CategoryIcon category={cat} color={color} size={18} />
                    <span className="text-[11px] font-semibold"
                      style={{ color: active ? color : 'var(--kairo-muted)' }}>
                      {CATEGORY_LABELS[cat]}
                    </span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* ── Prioridad ─────────────────────────────────── */}
          <div>
            <FieldLabel>Prioridad</FieldLabel>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map(p => {
                const active = form.priority === p
                const color  = PRIORITY_COLORS[p]
                return (
                  <motion.button
                    key={p} type="button"
                    onClick={() => set('priority', p)}
                    whileTap={{ scale: 0.94 }}
                    className="py-2.5 rounded-xl text-sm font-semibold border transition-colors duration-150 focus-visible:outline-none"
                    style={{
                      backgroundColor: active
                        ? `color-mix(in srgb, ${color} 14%, transparent)`
                        : 'var(--kairo-surface)',
                      borderColor: active ? color : 'var(--kairo-border)',
                      color: active ? color : 'var(--kairo-muted)',
                    }}
                    aria-pressed={active}
                  >
                    <span className="flex items-center justify-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: active ? color : 'var(--kairo-border)' }} />
                      {PRIORITY_LABELS[p]}
                    </span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* ── Nota ──────────────────────────────────────── */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <FieldLabel>Nota</FieldLabel>
              <span className="text-[11px] text-kairo-muted dark:text-kairo-dark-muted mb-2">
                {form.note.length}/300
              </span>
            </div>
            <AutoTextarea
              value={form.note}
              onChange={e => set('note', e.target.value.slice(0, 300))}
              placeholder="Detalles opcionales..."
              maxLength={300}
            />
          </div>

          {/* ── Botón guardar ─────────────────────────────── */}
          <motion.button
            type="button"
            onClick={handleSave}
            disabled={saving}
            whileTap={{ scale: 0.97 }}
            className="w-full py-4 rounded-2xl text-white font-semibold text-sm focus-visible:outline-none disabled:opacity-60 transition-opacity duration-150"
            style={{ backgroundColor: 'var(--kairo-green)' }}
          >
            {saving ? 'Guardando...' : isEditMode ? 'Guardar cambios' : 'Agregar'}
          </motion.button>

        </div>
      </div>
    </BottomSheet>
  )
}
