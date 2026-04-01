// === src/screens/HomeScreen.jsx ===
// ACTUALIZADO — buscador inline, sección atrasados, pill mejorado

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp }           from '../context/AppContext'
import { useReminders }     from '../hooks/useReminders'
import { useNotifications } from '../hooks/useNotifications'
import { useHaptics }       from '../hooks/useHaptics'

import ReminderList from '../components/reminders/ReminderList'
import ReminderItem from '../components/reminders/ReminderItem'
import ReminderForm from '../components/reminders/ReminderForm'
import EmptyState      from '../components/reminders/EmptyState'
import CompletedSheet from '../components/reminders/CompletedSheet'
import FAB          from '../components/ui/FAB'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 6)  return 'Buenas noches'
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

function formatTodayLong() {
  const now = new Date()
  const weekday   = now.toLocaleDateString('es', { weekday: 'long' })
  const day       = now.getDate()
  const month     = now.toLocaleDateString('es', { month: 'long' })
  const w = weekday.charAt(0).toUpperCase() + weekday.slice(1).toLowerCase()
  return `${w}, ${day} de ${month.toLowerCase()}`
}

function countPending(sections) {
  return (sections.overdue?.length ?? 0) + sections.today.length + sections.tomorrow.length + sections.upcoming.length
}

export default function HomeScreen() {
  const { form, openForm, closeForm } = useApp()
  const { reminders, add, update, remove, toggle, getSections } = useReminders()
  const { schedule, cancel }          = useNotifications()
  const { tapLight, tapMedium, tapHeavy } = useHaptics()

  const [editReminder, setEditReminder] = useState(null)
  const [searchQuery,    setSearchQuery]    = useState('')
  const [completedOpen,  setCompletedOpen]  = useState(false)
  const [searchOpen,   setSearchOpen]   = useState(false)
  const searchInputRef = useRef(null)
  const isInitialLoad  = useRef(true)

  useEffect(() => {
    const t = setTimeout(() => { isInitialLoad.current = false }, 1200)
    return () => clearTimeout(t)
  }, [])

  // Resultados de búsqueda — filtra sobre TODOS los recordatorios
  const searchResults = searchQuery.trim().length > 0
    ? reminders.filter(r =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.note?.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 20)
    : []

  const sections = getSections()
  const total    = countPending(sections)
  const isEmpty  = total === 0 && !searchQuery

  function openSearch() {
    tapLight()
    setSearchOpen(true)
    setTimeout(() => searchInputRef.current?.focus(), 80)
  }

  function closeSearch() {
    setSearchOpen(false)
    setSearchQuery('')
  }

  function handleOpenCreate() { tapLight(); setEditReminder(null); openForm(null) }
  function handleOpenEdit(r)  { tapLight(); setEditReminder(r); openForm(r) }
  function handleCloseForm()  { closeForm(); setEditReminder(null) }

  async function handleSave(payload) {
    tapMedium()
    if (editReminder) await update(editReminder.id, payload, cancel, schedule)
    else              await add(payload, schedule)
  }

  async function handleToggle(id) { tapLight();  await toggle(id, cancel) }
  async function handleDelete(id) { tapHeavy();  await remove(id, cancel) }

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ────────────────────────────────────────── */}
      <header className="px-5 pt-12 pb-3 flex-shrink-0 bg-kairo-bg dark:bg-kairo-dark-bg">
        <AnimatePresence mode="wait">
          {searchOpen ? (
            /* Barra de búsqueda */
            <motion.div
              key="search"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="flex items-center gap-3"
            >
              <div className="flex-1 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl"
                style={{ backgroundColor: 'var(--kairo-elevated)', border: '1px solid var(--kairo-border)' }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <circle cx="7" cy="7" r="5" stroke="var(--kairo-muted)" strokeWidth="1.5"/>
                  <path d="M11 11l2.5 2.5" stroke="var(--kairo-muted)" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Buscar recordatorios..."
                  className="flex-1 bg-transparent text-sm text-kairo-text dark:text-kairo-dark-text placeholder:text-kairo-muted dark:placeholder:text-kairo-dark-muted focus:outline-none"
                  style={{ border: 'none', padding: 0 }}
                />
                {searchQuery && (
                  <button type="button" onClick={() => setSearchQuery('')} className="focus-visible:outline-none">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <circle cx="7" cy="7" r="6" fill="var(--kairo-border)"/>
                      <path d="M4.5 4.5l5 5M9.5 4.5l-5 5" stroke="var(--kairo-muted)" strokeWidth="1.4" strokeLinecap="round"/>
                    </svg>
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={closeSearch}
                className="text-sm font-medium focus-visible:outline-none flex-shrink-0"
                style={{ color: 'var(--kairo-green)' }}
              >
                Cancelar
              </button>
            </motion.div>
          ) : (
            /* Header normal */
            <motion.div
              key="header"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-kairo-muted dark:text-kairo-dark-muted uppercase tracking-widest mb-1">
                    {getGreeting()}
                  </p>
                  <h1 className="font-display text-[2.2rem] leading-[1.1] text-kairo-text dark:text-kairo-dark-text">
                    Kairo
                  </h1>
                  <p className="text-[13px] text-kairo-muted dark:text-kairo-dark-muted mt-1">
                    {formatTodayLong()}
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  {/* Pill de pendientes */}
                  {total > 0 && (
                    <div className="px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: 'var(--kairo-greenSoft)', color: 'var(--kairo-green)' }}>
                      {total}
                    </div>
                  )}
                  {/* Botón de búsqueda */}
                  <motion.button
                    type="button"
                    onClick={openSearch}
                    whileTap={{ scale: 0.88 }}
                    className="w-9 h-9 rounded-full flex items-center justify-center focus-visible:outline-none"
                    style={{ backgroundColor: 'var(--kairo-elevated)' }}
                    aria-label="Buscar"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="7" cy="7" r="5" stroke="var(--kairo-muted)" strokeWidth="1.5"/>
                      <path d="M11 11l2.5 2.5" stroke="var(--kairo-muted)" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <div className="h-px bg-kairo-border dark:bg-kairo-dark-border flex-shrink-0 mx-5" />

      {/* ── Contenido ─────────────────────────────────────── */}
      <div className="flex-1 scroll-area relative">
        <AnimatePresence mode="wait">
          {searchOpen && searchQuery ? (
            /* Resultados de búsqueda */
            <motion.div
              key="search-results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {searchResults.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-8">
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mb-4" aria-hidden="true">
                    <circle cx="18" cy="18" r="12" stroke="var(--kairo-border)" strokeWidth="2"/>
                    <path d="M27 27l7 7" stroke="var(--kairo-border)" strokeWidth="2" strokeLinecap="round"/>
                    <path d="M14 18h8M18 14v8" stroke="var(--kairo-border)" strokeWidth="1.8" strokeLinecap="round" opacity="0.5"/>
                  </svg>
                  <p className="text-sm text-kairo-muted dark:text-kairo-dark-muted text-center">
                    Sin resultados para "{searchQuery}"
                  </p>
                </div>
              ) : (
                <div>
                  <div className="px-5 pt-4 pb-2">
                    <span className="text-xs font-semibold text-kairo-muted dark:text-kairo-dark-muted uppercase tracking-wide">
                      {searchResults.length} resultado{searchResults.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {searchResults.map((r, idx) => (
                    <ReminderItem
                      key={r.id}
                      reminder={r}
                      index={idx}
                      onToggle={handleToggle}
                      onEdit={handleOpenEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                  <div className="h-20" />
                </div>
              )}
            </motion.div>
          ) : isEmpty ? (
            <motion.div key="empty" className="flex flex-col h-full">
              <EmptyState onAdd={handleOpenCreate} />
            </motion.div>
          ) : (
            <motion.div key="list">
              <ReminderList
                sections={sections}
                onToggle={handleToggle}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
                isInitialLoad={isInitialLoad.current}
              />
              {/* Botón para ver completados */}
              {reminders.filter(r => r.completed).length > 0 && (
                <div className="flex justify-center py-6">
                  <motion.button
                    type="button"
                    onClick={() => { tapLight(); setCompletedOpen(true) }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold focus-visible:outline-none transition-colors duration-150"
                    style={{
                      backgroundColor: 'var(--kairo-elevated)',
                      color: 'var(--kairo-muted)',
                      border: '1px solid var(--kairo-border)',
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M2 7l4 4 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {reminders.filter(r => r.completed).length} completado{reminders.filter(r => r.completed).length !== 1 ? 's' : ''}
                  </motion.button>
                </div>
              )}
              <div className="h-20" />
            </motion.div>
          )}
        </AnimatePresence>

        {!isEmpty && !searchOpen && <FAB onPress={handleOpenCreate} />}
      </div>

      <CompletedSheet
        open={completedOpen}
        onClose={() => setCompletedOpen(false)}
        reminders={reminders}
        onToggle={handleToggle}
      />

      <ReminderForm
        open={form.open}
        onClose={handleCloseForm}
        onSave={handleSave}
        reminder={editReminder}
      />
    </div>
  )
}
