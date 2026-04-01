// === src/components/reminders/ReminderItem.jsx ===
// ACTUALIZADO — animación entrada spring, completado animado, swipe mejorado

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import PriorityBar   from '../ui/PriorityBar'
import Checkbox      from '../ui/Checkbox'
import CategoryBadge from '../ui/CategoryBadge'

const SWIPE_THRESHOLD = 55

export default function ReminderItem({ reminder, onToggle, onEdit, onDelete, index = 0, overdue = false }) {
  const [swipeOpen,     setSwipeOpen]     = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [exiting,       setExiting]       = useState(false)

  // El checkbox llama a onToggle directamente — el deshacer lo maneja useReminders
  function handleToggle() {
    if (reminder.completed) { onToggle(reminder.id); return }
    // Animar salida solo visualmente; el revert lo hace el deshacer
    setExiting(true)
    setTimeout(() => {
      onToggle(reminder.id)
    }, 320)
  }

  function handleDragEnd(_, info) {
    const swiped = info.offset.x < -SWIPE_THRESHOLD || info.velocity.x < -400
    setSwipeOpen(swiped)
  }

  function handleDeletePress() {
    if (!deleteConfirm) {
      setDeleteConfirm(true)
      setTimeout(() => setDeleteConfirm(false), 3000)
      return
    }
    onDelete(reminder.id)
  }

  const priorityColor = reminder.priority === 'alta'
    ? 'var(--kairo-alta)' : reminder.priority === 'media'
    ? 'var(--kairo-media)' : 'var(--kairo-baja)'

  return (
    <motion.div
      layout
      /*
        Entrada: spring con overshoot sutil.
        staggerChildren se aplica desde ReminderList pasando `index`
        como custom para el delay inicial.
      */
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={exiting
        ? { opacity: 0, x: 56, scale: 0.96, transition: { duration: 0.28, ease: 'easeIn' } }
        : { opacity: 1, y: 0, x: 0, scale: 1, transition: {
            type: 'spring',
            stiffness: 380,
            damping: 32,
            delay: index * 0.04,
          }}
      }
      exit={{
        opacity: 0,
        height: 0,
        marginBottom: 0,
        transition: { duration: 0.22, ease: 'easeOut' },
      }}
      className="relative overflow-hidden"
    >
      {/* Zona de eliminar detrás */}
      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
        <AnimatePresence>
          {swipeOpen && (
            <motion.button
              initial={{ opacity: 0, scale: 0.85, x: 8 }}
              animate={deleteConfirm
                ? { opacity: 1, scale: 1, x: [0, -4, 4, -3, 3, 0] }  // shake al pedir confirm
                : { opacity: 1, scale: 1, x: 0 }
              }
              exit={{ opacity: 0, scale: 0.85, x: 8 }}
              transition={{ duration: deleteConfirm ? 0.4 : 0.15 }}
              type="button"
              onClick={handleDeletePress}
              className="rounded-xl flex items-center gap-2 text-xs font-bold focus-visible:outline-none"
              style={{
                padding: deleteConfirm ? '10px 16px' : '10px 14px',
                backgroundColor: deleteConfirm
                  ? 'var(--kairo-alta)'
                  : 'color-mix(in srgb, var(--kairo-alta) 12%, transparent)',
                color: deleteConfirm ? 'white' : 'var(--kairo-alta)',
                border: deleteConfirm ? 'none' : '1px solid color-mix(in srgb, var(--kairo-alta) 25%, transparent)',
                transition: 'background-color 0.2s, padding 0.2s',
                minWidth: deleteConfirm ? '110px' : '90px',
              }}
            >
              {deleteConfirm ? (
                <>
                  {/* Ícono de advertencia cuando pide confirmación */}
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <path d="M6.5 1.5L11.5 11H1.5L6.5 1.5Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
                    <path d="M6.5 5v3M6.5 9.5v.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  Confirmar
                </>
              ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <path d="M2 3h9M5 3V2h3v1M4.5 3v7h4V3"
                      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Eliminar
                </>
              )}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Fila principal */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -100, right: 0 }}
        dragElastic={{ left: 0.08, right: 0 }}
        onDragEnd={handleDragEnd}
        animate={{ x: swipeOpen ? -88 : 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 38 }}
        onClick={() => {
          if (swipeOpen) { setSwipeOpen(false); return }
          onEdit(reminder)
        }}
        className="flex items-stretch cursor-pointer select-none bg-kairo-bg dark:bg-kairo-dark-bg active:bg-kairo-elevated dark:active:bg-kairo-dark-elevated transition-colors duration-100"
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && onEdit(reminder)}
        aria-label={`Editar: ${reminder.title}`}
      >
        {/* Barra de prioridad — 4px, más visible */}
        <div
          className="w-1 flex-shrink-0 self-stretch"
          style={{ backgroundColor: priorityColor, minHeight: '60px' }}
        />

        {/* Contenido */}
        <div className="flex-1 flex flex-col gap-1 py-4 pl-4 pr-2 min-w-0 border-b border-kairo-border dark:border-kairo-dark-border">
          {/* Hora en verde sobre su propia línea */}
          {reminder.time ? (
            <span className="font-mono text-[11px] font-bold tracking-tight"
              style={{ color: overdue ? 'var(--kairo-alta)' : 'var(--kairo-green)' }}>
              {reminder.time}
            </span>
          ) : (
            <span className="font-mono text-[11px]"
              style={{ color: overdue ? 'var(--kairo-alta)' : 'var(--kairo-muted)', opacity: overdue ? 0.8 : 0.55 }}>
              {overdue ? 'atrasado' : 'todo el día'}
            </span>
          )}

          {/* Título con tachado animado al completarse */}
          <motion.span
            className="text-[15px] font-semibold leading-snug"
            animate={{
              color: reminder.completed ? 'var(--kairo-muted)' : 'var(--kairo-text)',
              textDecoration: reminder.completed ? 'line-through' : 'none',
            }}
            transition={{ duration: 0.2 }}
          >
            {reminder.title}
          </motion.span>

          {/* Nota preview — si existe y no está completado */}
          {reminder.note && !reminder.completed && (
            <p className="text-[12px] leading-snug truncate"
              style={{ color: 'var(--kairo-muted)' }}>
              {reminder.note}
            </p>
          )}

          <div className="mt-0.5">
            <CategoryBadge category={reminder.category} />
          </div>
        </div>

        {/* Checkbox */}
        <div
          className="flex items-center px-4 border-b border-kairo-border dark:border-kairo-dark-border"
          onClick={e => { e.stopPropagation(); handleToggle() }}
        >
          <Checkbox checked={reminder.completed} onChange={handleToggle} />
        </div>
      </motion.div>
    </motion.div>
  )
}
