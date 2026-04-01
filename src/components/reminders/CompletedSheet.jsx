// === src/components/reminders/CompletedSheet.jsx ===
/*
  Panel de recordatorios completados.
  Se abre desde HomeScreen con un botón en el footer de la lista.
  Muestra el historial agrupado por fecha, con opción de desmarcar.
*/

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import BottomSheet   from '../ui/BottomSheet'
import Checkbox      from '../ui/Checkbox'
import CategoryBadge from '../ui/CategoryBadge'
import PriorityBar   from '../ui/PriorityBar'

function formatGroupDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const today = new Date()
  today.setHours(0,0,0,0)
  const diff = Math.round((today - date) / 86400000)
  if (diff === 0) return 'Hoy'
  if (diff === 1) return 'Ayer'
  if (diff < 7)  return `Hace ${diff} días`
  return date.toLocaleDateString('es', { day: 'numeric', month: 'long' })
}

export default function CompletedSheet({ open, onClose, reminders, onToggle }) {
  const completed = reminders.filter(r => r.completed)

  // Agrupar por fecha de creación (aproximación — no guardamos fecha de completado)
  const grouped = useMemo(() => {
    const map = new Map()
    const sorted = [...completed].sort((a, b) => b.createdAt - a.createdAt)
    for (const r of sorted) {
      const key = r.date
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(r)
    }
    return map
  }, [completed])

  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="pb-8">
        {/* Header */}
        <div className="px-5 pt-2 pb-4 flex items-center justify-between border-b border-kairo-border dark:border-kairo-dark-border">
          <div>
            <h2 className="font-display text-xl text-kairo-text dark:text-kairo-dark-text">
              Completados
            </h2>
            <p className="text-xs text-kairo-muted dark:text-kairo-dark-muted mt-0.5">
              {completed.length === 0
                ? 'Ninguno aún'
                : `${completed.length} recordatorio${completed.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <button
            type="button" onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full focus-visible:outline-none"
            style={{ backgroundColor: 'var(--kairo-elevated)', color: 'var(--kairo-muted)' }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Vacío */}
        {completed.length === 0 && (
          <div className="flex flex-col items-center py-14 px-8">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mb-4">
              <circle cx="24" cy="24" r="20" fill="var(--kairo-elevated)"/>
              <path d="M16 24l6 6 10-12" stroke="var(--kairo-border)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <p className="text-sm text-kairo-muted dark:text-kairo-dark-muted text-center leading-relaxed">
              Cuando completes un recordatorio aparecerá aquí.
            </p>
          </div>
        )}

        {/* Lista agrupada */}
        {Array.from(grouped.entries()).map(([date, items]) => (
          <div key={date}>
            {/* Sub-header de fecha */}
            <div className="px-5 py-2 bg-kairo-elevated dark:bg-kairo-dark-elevated border-y border-kairo-border dark:border-kairo-dark-border">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-kairo-muted dark:text-kairo-dark-muted">
                {formatGroupDate(date)}
              </span>
            </div>

            {items.map(r => (
              <motion.div
                key={r.id}
                layout
                className="flex items-stretch border-b border-kairo-border dark:border-kairo-dark-border"
              >
                <PriorityBar priority={r.priority} />
                <div className="flex-1 flex flex-col gap-1.5 py-3.5 pl-4 pr-2 min-w-0">
                  <span className="text-[14px] font-medium line-through text-kairo-muted dark:text-kairo-dark-muted leading-snug">
                    {r.title}
                  </span>
                  <CategoryBadge category={r.category} />
                </div>
                {/* Checkbox para desmarcar */}
                <div
                  className="flex items-center px-4"
                  onClick={() => onToggle(r.id)}
                >
                  <Checkbox checked={true} onChange={() => onToggle(r.id)} />
                </div>
              </motion.div>
            ))}
          </div>
        ))}
      </div>
    </BottomSheet>
  )
}
