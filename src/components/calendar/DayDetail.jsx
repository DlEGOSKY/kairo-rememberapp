// === src/components/calendar/DayDetail.jsx ===

/*
  Panel de detalle del día seleccionado en el calendario.
  Se monta en un BottomSheet.
  
  Muestra TODOS los recordatorios del día (completados y pendientes)
  porque el calendario es una vista histórica, no solo pendientes.
  
  Permite marcar completado y editar desde aquí —
  llama a los mismos handlers de HomeScreen para no duplicar lógica.
*/

import BottomSheet   from '../ui/BottomSheet'
import PriorityBar   from '../ui/PriorityBar'
import Checkbox      from '../ui/Checkbox'
import CategoryBadge from '../ui/CategoryBadge'

// "2026-03-27" → "viernes, 27 de marzo"
function formatDayFull(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const date    = new Date(year, month - 1, day)
  const weekday = date.toLocaleDateString('es', { weekday: 'long' })
  const monthName = date.toLocaleDateString('es', { month: 'long' })
  const w = weekday.charAt(0).toUpperCase() + weekday.slice(1).toLowerCase()
  return `${w}, ${day} de ${monthName.toLowerCase()}`
}

function DayReminderRow({ reminder, onToggle, onEdit }) {
  return (
    <button
      type="button"
      onClick={() => onEdit(reminder)}
      className="
        w-full flex items-stretch gap-3
        px-5 py-3.5 text-left
        border-b border-kairo-border dark:border-kairo-dark-border
        active:bg-kairo-elevated dark:active:bg-kairo-dark-elevated
        transition-colors duration-100
        focus-visible:outline-none
      "
    >
      <PriorityBar priority={reminder.priority} />

      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
        <div className="flex items-center gap-2">
          {reminder.time ? (
            <span className="font-mono text-xs font-medium text-kairo-muted dark:text-kairo-dark-muted tabular-nums flex-shrink-0">
              {reminder.time}
            </span>
          ) : (
            <span className="font-mono text-xs text-kairo-muted dark:text-kairo-dark-muted opacity-50 flex-shrink-0">
              todo el día
            </span>
          )}
          <span className={`
            text-sm font-medium truncate
            ${reminder.completed
              ? 'line-through text-kairo-muted dark:text-kairo-dark-muted'
              : 'text-kairo-text dark:text-kairo-dark-text'}
          `}>
            {reminder.title}
          </span>
        </div>
        <CategoryBadge category={reminder.category} />
      </div>

      <div
        onClick={(e) => { e.stopPropagation(); onToggle(reminder.id) }}
        className="flex items-center pl-1"
      >
        <Checkbox checked={reminder.completed} onChange={() => onToggle(reminder.id)} />
      </div>
    </button>
  )
}

export default function DayDetail({
  open,
  onClose,
  dateStr,
  reminders,
  onToggle,
  onEdit,
}) {
  if (!dateStr) return null

  const pending   = reminders.filter(r => !r.completed)
  const completed = reminders.filter(r =>  r.completed)

  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="pb-8">
        {/* Cabecera */}
        <div className="px-5 pt-2 pb-4 border-b border-kairo-border dark:border-kairo-dark-border">
          <p className="font-display text-xl text-kairo-text dark:text-kairo-dark-text capitalize">
            {formatDayFull(dateStr)}
          </p>
          <p className="text-xs text-kairo-muted dark:text-kairo-dark-muted mt-0.5">
            {reminders.length === 0
              ? 'Sin recordatorios'
              : `${reminders.length} recordatorio${reminders.length > 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Sin recordatorios */}
        {reminders.length === 0 && (
          <div className="flex flex-col items-center py-12 px-8">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
              style={{ backgroundColor: 'var(--kairo-elevated)' }}
            >
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="8" stroke="var(--kairo-border)" strokeWidth="1.5" />
                <path d="M11 7v5l3 2" stroke="var(--kairo-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="text-sm text-kairo-muted dark:text-kairo-dark-muted text-center">
              Nada programado para este día
            </p>
          </div>
        )}

        {/* Pendientes */}
        {pending.length > 0 && (
          <div>
            {pending.map(r => (
              <DayReminderRow
                key={r.id}
                reminder={r}
                onToggle={onToggle}
                onEdit={onEdit}
              />
            ))}
          </div>
        )}

        {/* Completados */}
        {completed.length > 0 && (
          <div>
            <div className="px-5 pt-4 pb-2">
              <span className="text-xs font-medium text-kairo-muted dark:text-kairo-dark-muted uppercase tracking-wide">
                Completados
              </span>
            </div>
            {completed.map(r => (
              <DayReminderRow
                key={r.id}
                reminder={r}
                onToggle={onToggle}
                onEdit={onEdit}
              />
            ))}
          </div>
        )}
      </div>
    </BottomSheet>
  )
}
