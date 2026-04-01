// === src/components/calendar/CalendarGrid.jsx ===

/*
  Cuadrícula mensual de Kairo.
  
  Construye la grilla de 7 columnas a partir del mes activo.
  Los días que tienen recordatorios muestran hasta 3 puntos
  de color — uno por cada categoría distinta presente ese día.
  La categoría más urgente (por prioridad) determina el primer punto.

  useMemo en la construcción de la cuadrícula: solo recalcula
  cuando cambia el mes o cambia el mapa de recordatorios.
*/

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import CalendarDay from './CalendarDay'

const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']

/*
  Construye el array de días para la cuadrícula.
  Incluye celdas vacías al inicio para alinear con el día de la semana.
  Lunes = 0 (convención europea, usada en ES).
*/
function buildCalendarDays(year, month) {
  const firstDay  = new Date(year, month, 1)
  const lastDay   = new Date(year, month + 1, 0)
  const totalDays = lastDay.getDate()

  // getDay() devuelve 0=Dom, 1=Lun... convertimos a Lun=0
  const startOffset = (firstDay.getDay() + 6) % 7

  const days = []

  // Celdas vacías antes del día 1
  for (let i = 0; i < startOffset; i++) {
    days.push(null)
  }

  // Días del mes
  for (let d = 1; d <= totalDays; d++) {
    days.push(d)
  }

  return days
}

// "YYYY-MM-DD" para un día específico
function toDateString(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

// Fecha de hoy como string para comparar
function todayString() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

export default function CalendarGrid({
  year,
  month,
  datesMap,       // Map<"YYYY-MM-DD", reminder[]> de useReminders
  selectedDate,
  onSelectDay,
  slideDirection, // 'left' | 'right' para la animación entre meses
}) {
  const today = todayString()

  const days = useMemo(
    () => buildCalendarDays(year, month),
    [year, month]
  )

  const variants = {
    enter: (dir) => ({
      x: dir === 'left' ? 40 : -40,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit:   (dir) => ({
      x: dir === 'left' ? -40 : 40,
      opacity: 0,
    }),
  }

  return (
    <div className="px-4">
      {/* Cabecera de días de la semana */}
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map(d => (
          <div
            key={d}
            className="
              text-center text-[11px] font-medium
              text-kairo-muted dark:text-kairo-dark-muted
              py-1.5
            "
          >
            {d}
          </div>
        ))}
      </div>

      {/* Cuadrícula de días — animada al cambiar de mes */}
      <AnimatePresence mode="wait" custom={slideDirection}>
        <motion.div
          key={`${year}-${month}`}
          custom={slideDirection}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="grid grid-cols-7 gap-y-1"
        >
          {days.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} />
            }

            const dateStr    = toDateString(year, month, day)
            const reminders  = datesMap.get(dateStr) ?? []
            const isToday    = dateStr === today
            const isSelected = dateStr === selectedDate

            return (
              <CalendarDay
                key={dateStr}
                day={day}
                dateStr={dateStr}
                reminders={reminders}
                isToday={isToday}
                isSelected={isSelected}
                onPress={() => onSelectDay(dateStr)}
              />
            )
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
