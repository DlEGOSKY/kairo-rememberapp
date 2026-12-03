// === src/screens/CalendarScreen.jsx ===

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useReminders }     from '../hooks/useReminders'
import { useNotifications } from '../hooks/useNotifications'
import { useHaptics }       from '../hooks/useHaptics'

import CalendarGrid from '../components/calendar/CalendarGrid'
import DayDetail    from '../components/calendar/DayDetail'
import ReminderForm from '../components/reminders/ReminderForm'
import FAB          from '../components/ui/FAB'

const MONTH_NAMES = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre',
]
const MONTH_SHORT = [
  'Ene','Feb','Mar','Abr','May','Jun',
  'Jul','Ago','Sep','Oct','Nov','Dic',
]

function buildYearRange() {
  const now = new Date().getFullYear()
  const years = []
  for (let y = now - 3; y <= now + 5; y++) years.push(y)
  return years
}

function toLocalDateString(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function CalendarScreen() {
  const now = new Date()

  const [year,       setYear]       = useState(now.getFullYear())
  const [month,      setMonth]      = useState(now.getMonth())
  const [slideDir,   setSlideDir]   = useState('left')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerYear, setPickerYear] = useState(now.getFullYear())

  const [selectedDate,  setSelectedDate]  = useState(null)
  const [detailOpen,    setDetailOpen]    = useState(false)
  const [editReminder,  setEditReminder]  = useState(null)
  const [formOpen,      setFormOpen]      = useState(false)
  // Fecha pre-seleccionada al crear desde el calendario
  const [createDate,    setCreateDate]    = useState(null)

  const { getDatesWithReminders, getByDate, toggle, update, add } = useReminders()
  const { schedule, cancel } = useNotifications()
  const { tapLight, tapMedium } = useHaptics()

  const datesMap = getDatesWithReminders()
  const YEARS    = buildYearRange()

  // ─── Navegación de mes ───────────────────────────────────────────────────

  function prevMonth() {
    tapLight(); setSlideDir('right')
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else             { setMonth(m => m - 1) }
  }

  function nextMonth() {
    tapLight(); setSlideDir('left')
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else              { setMonth(m => m + 1) }
  }

  // ─── Picker ──────────────────────────────────────────────────────────────

  function openPicker() { tapLight(); setPickerYear(year); setPickerOpen(true) }

  function selectFromPicker(y, m) {
    tapLight()
    setSlideDir(y > year || (y === year && m > month) ? 'left' : 'right')
    setYear(y); setMonth(m); setPickerOpen(false)
  }

  // ─── Día ─────────────────────────────────────────────────────────────────

  function handleSelectDay(dateStr) {
    tapLight(); setSelectedDate(dateStr); setDetailOpen(true)
  }

  // ─── Toggle ──────────────────────────────────────────────────────────────

  async function handleToggle(id) {
    tapLight(); await toggle(id, cancel, schedule)
  }

  // ─── Editar ──────────────────────────────────────────────────────────────

  function handleEdit(reminder) {
    tapLight(); setEditReminder(reminder)
    setDetailOpen(false)
    setTimeout(() => setFormOpen(true), 300)
  }

  // ─── Crear desde calendario ──────────────────────────────────────────────

  function handleCreate() {
    tapLight()
    setEditReminder(null)
    setCreateDate(selectedDate ?? toLocalDateString())
    setFormOpen(true)
  }

  // ─── Guardar ─────────────────────────────────────────────────────────────

  async function handleSave(payload) {
    tapMedium()
    if (editReminder) {
      const saved = await update(editReminder.id, payload, cancel, schedule)
      if (!saved) return null
      setFormOpen(false); setEditReminder(null)
      setTimeout(() => setDetailOpen(true), 200)
      return saved
    } else {
      const saved = await add(payload, schedule)
      if (!saved) return null
      setFormOpen(false); setCreateDate(null)
      return saved
    }
  }

  // ─── Contador del mes ────────────────────────────────────────────────────

  const monthStr   = `${year}-${String(month + 1).padStart(2, '0')}`
  const monthCount = Array.from(datesMap.entries())
    .filter(([d]) => d.startsWith(monthStr))
    .reduce((acc, [, rs]) => acc + rs.filter(r => !r.completed).length, 0)

  const dayReminders = selectedDate ? getByDate(selectedDate) : []

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full">

      {/* Header */}
      <header className="px-5 pt-12 pb-4 flex-shrink-0 bg-kairo-bg dark:bg-kairo-dark-bg">
        <p className="text-[11px] font-semibold text-kairo-muted dark:text-kairo-dark-muted uppercase tracking-widest mb-1">
          Calendario
        </p>
        <div className="flex items-end justify-between">
          <h1 className="font-display text-[2.2rem] leading-[1.1] text-kairo-text dark:text-kairo-dark-text">
            Vista mensual
          </h1>
          {monthCount > 0 && (
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full mb-1"
              style={{ backgroundColor: 'var(--kairo-greenSoft)', color: 'var(--kairo-green)' }}
            >
              {monthCount} pendiente{monthCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </header>

      <div className="h-px bg-kairo-border dark:bg-kairo-dark-border flex-shrink-0 mx-5" />

      {/* Navegación de mes */}
      <div className="flex items-center justify-between px-4 py-3 flex-shrink-0">
        <motion.button
          type="button" onClick={prevMonth}
          whileTap={{ scale: 0.88 }} transition={{ duration: 0.1 }}
          className="w-9 h-9 rounded-full flex items-center justify-center bg-kairo-elevated dark:bg-kairo-dark-elevated focus-visible:outline-none"
          aria-label="Mes anterior"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 12L6 8l4-4" stroke="var(--kairo-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.button>

        {/* Título clickeable → picker */}
        <motion.button
          type="button" onClick={openPicker}
          whileTap={{ scale: 0.96 }}
          className="flex flex-col items-center gap-0.5 focus-visible:outline-none px-4 py-1 rounded-xl"
          aria-label="Seleccionar mes y año"
        >
          <span className="font-display text-lg text-kairo-text dark:text-kairo-dark-text leading-none">
            {MONTH_NAMES[month]}
          </span>
          <span className="text-xs text-kairo-muted dark:text-kairo-dark-muted flex items-center gap-1">
            {year}
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 3.5L5 6.5L8 3.5" stroke="var(--kairo-muted)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
        </motion.button>

        <motion.button
          type="button" onClick={nextMonth}
          whileTap={{ scale: 0.88 }} transition={{ duration: 0.1 }}
          className="w-9 h-9 rounded-full flex items-center justify-center bg-kairo-elevated dark:bg-kairo-dark-elevated focus-visible:outline-none"
          aria-label="Mes siguiente"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 4l4 4-4 4" stroke="var(--kairo-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.button>
      </div>

      {/* Cuadrícula */}
      <div className="flex-1 overflow-y-auto scroll-area">
        <CalendarGrid
          year={year} month={month}
          datesMap={datesMap}
          selectedDate={selectedDate}
          onSelectDay={handleSelectDay}
          slideDirection={slideDir}
        />
      </div>

      {/* FAB */}
      <FAB onPress={handleCreate} />

      {/* Picker de mes/año */}
      <AnimatePresence>
        {pickerOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/40 z-[60]"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setPickerOpen(false)}
            />
            <motion.div
              className="fixed bottom-0 left-0 right-0 z-[70] mx-auto max-w-[430px] bg-kairo-elevated dark:bg-kairo-dark-elevated rounded-t-[1.75rem] pb-8"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
            >
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-8 h-1 rounded-full bg-kairo-border dark:bg-kairo-dark-border" />
              </div>

              {/* Selector de año */}
              <div className="px-5 pt-3 pb-4">
                <p className="text-xs font-semibold text-kairo-muted dark:text-kairo-dark-muted uppercase tracking-widest mb-3">Año</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {YEARS.map(y => (
                    <motion.button
                      key={y} type="button"
                      onClick={() => setPickerYear(y)}
                      whileTap={{ scale: 0.93 }}
                      className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors duration-150 focus-visible:outline-none"
                      style={{
                        backgroundColor: pickerYear === y ? 'color-mix(in srgb, var(--kairo-green) 12%, transparent)' : 'var(--kairo-surface)',
                        borderColor: pickerYear === y ? 'var(--kairo-green)' : 'var(--kairo-border)',
                        color: pickerYear === y ? 'var(--kairo-green)' : 'var(--kairo-muted)',
                      }}
                    >{y}</motion.button>
                  ))}
                </div>
              </div>

              {/* Selector de mes */}
              <div className="px-5">
                <p className="text-xs font-semibold text-kairo-muted dark:text-kairo-dark-muted uppercase tracking-widest mb-3">Mes</p>
                <div className="grid grid-cols-4 gap-2">
                  {MONTH_SHORT.map((name, idx) => {
                    const isActive = pickerYear === year && idx === month
                    return (
                      <motion.button
                        key={idx} type="button"
                        onClick={() => selectFromPicker(pickerYear, idx)}
                        whileTap={{ scale: 0.93 }}
                        className="py-3 rounded-xl text-sm font-semibold border transition-colors duration-150 focus-visible:outline-none"
                        style={{
                          backgroundColor: isActive ? 'var(--kairo-green)' : 'var(--kairo-surface)',
                          borderColor: isActive ? 'var(--kairo-green)' : 'var(--kairo-border)',
                          color: isActive ? 'white' : 'var(--kairo-text)',
                        }}
                      >{name}</motion.button>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* DayDetail */}
      <DayDetail
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        dateStr={selectedDate}
        reminders={dayReminders}
        onToggle={handleToggle}
        onEdit={handleEdit}
      />

      {/* ReminderForm */}
      <ReminderForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditReminder(null); setCreateDate(null) }}
        onSave={handleSave}
        reminder={editReminder}
        initialDate={createDate}
      />
    </div>
  )
}
