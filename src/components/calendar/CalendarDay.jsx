// === src/components/calendar/CalendarDay.jsx ===

/*
  Celda de día del calendario de Kairo.
  
  Estados visuales:
  - Normal: número en texto, sin fondo
  - Hoy: círculo con borde verde
  - Seleccionado: círculo relleno verde, texto blanco
  - Con recordatorios: puntos de color debajo del número
    (máximo 3 puntos, colores de categoría)
  
  Los puntos representan las categorías únicas del día.
  Si hay más de 3 categorías distintas, se muestran solo 3
  y el último punto se oscurece como indicador de "más".
*/

import { motion } from 'framer-motion'
import { CATEGORY_COLORS } from '../ui/CategoryIcon'

// Prioridad numérica para ordenar qué puntos aparecen primero
const PRIORITY_ORDER = { alta: 0, media: 1, baja: 2 }

function getDotsForDay(reminders) {
  if (reminders.length === 0) return []

  // Ordenar por prioridad para que el punto más urgente vaya primero
  const sorted = [...reminders].sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  )

  // Categorías únicas en orden de prioridad
  const seen = new Set()
  const dots = []
  for (const r of sorted) {
    if (!seen.has(r.category)) {
      seen.add(r.category)
      dots.push(CATEGORY_COLORS[r.category] ?? 'var(--kairo-muted)')
    }
    if (dots.length === 3) break
  }

  return dots
}

export default function CalendarDay({
  day,
  dateStr,
  reminders,
  isToday,
  isSelected,
  onPress,
}) {
  const dots = getDotsForDay(reminders)
  const hasDots = dots.length > 0

  return (
    <motion.button
      type="button"
      onClick={onPress}
      whileTap={{ scale: 0.88 }}
      transition={{ duration: 0.1 }}
      className="
        flex flex-col items-center justify-start
        pt-1 pb-1.5 gap-1
        rounded-xl
        focus-visible:outline-none
        min-h-[48px]
      "
      aria-label={`${dateStr}${reminders.length > 0 ? `, ${reminders.length} recordatorio${reminders.length > 1 ? 's' : ''}` : ''}`}
      aria-pressed={isSelected}
    >
      {/* Número del día */}
      <div
        className="
          w-8 h-8 rounded-full
          flex items-center justify-center
          text-sm font-medium
          transition-colors duration-150
        "
        style={{
          backgroundColor: isSelected
            ? 'var(--kairo-green)'
            : isToday
              ? 'transparent'
              : 'transparent',
          color: isSelected
            ? 'white'
            : isToday
              ? 'var(--kairo-green)'
              : 'var(--kairo-text)',
          border: isToday && !isSelected
            ? '1.5px solid var(--kairo-green)'
            : 'none',
        }}
      >
        {day}
      </div>

      {/* Puntos de categoría */}
      {hasDots && (
        <div className="flex gap-0.5 items-center">
          {dots.map((color, i) => (
            <div
              key={i}
              className="w-1 h-1 rounded-full"
              style={{
                backgroundColor: isSelected ? 'rgba(255,255,255,0.8)' : color,
              }}
            />
          ))}
        </div>
      )}
    </motion.button>
  )
}
