// === src/components/reminders/SectionHeader.jsx ===
// ACTUALIZADO — sub-sección "Atrasados" diferenciada visualmente

function formatUpcomingDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date    = new Date(year, month - 1, day)
  const weekday = date.toLocaleDateString('es', { weekday: 'short' })
  const dayNum  = date.getDate()
  const monthName = date.toLocaleDateString('es', { month: 'short' })
  return `${weekday.charAt(0).toUpperCase() + weekday.slice(1).toLowerCase()}, ${dayNum} de ${monthName.toLowerCase()}`
}

const SECTION_TITLES = { hoy: 'Hoy', mañana: 'Mañana', proximos: 'Próximos', atrasados: 'Atrasados' }

export default function SectionHeader({ type, count = 0, date = null }) {
  // Sub-header de fecha dentro de PROXIMOS
  if (type === 'proximos' && date) {
    return (
      <div className="px-5 py-2 mt-1 bg-kairo-elevated dark:bg-kairo-dark-elevated border-y border-kairo-border dark:border-kairo-dark-border">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-kairo-muted dark:text-kairo-dark-muted">
          {formatUpcomingDate(date)}
        </span>
      </div>
    )
  }

  // "Atrasados" — en rojo suave para llamar la atención sin alarmar
  if (type === 'atrasados') {
    return (
      <div className="px-5 pt-5 pb-3 flex items-baseline gap-2.5">
        <div
          className="w-1 h-6 rounded-full self-center flex-shrink-0"
          style={{ backgroundColor: 'var(--kairo-alta)', opacity: 0.7 }}
        />
        <h2 className="font-display text-[1.6rem] leading-none"
          style={{ color: 'var(--kairo-alta)' }}>
          Atrasados
        </h2>
        {count > 0 && (
          <span
            className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--kairo-alta) 12%, transparent)',
              color: 'var(--kairo-alta)',
            }}
          >
            {count}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="px-5 pt-5 pb-3 flex items-baseline gap-2.5">
      {type === 'hoy' && (
        <div
          className="w-1 h-6 rounded-full self-center flex-shrink-0"
          style={{ backgroundColor: 'var(--kairo-green)' }}
        />
      )}
      <h2 className="font-display text-[1.6rem] leading-none text-kairo-text dark:text-kairo-dark-text">
        {SECTION_TITLES[type] ?? type}
      </h2>
      {count > 0 && (
        <span
          className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: type === 'hoy' ? 'var(--kairo-greenSoft)' : 'var(--kairo-elevated)',
            color: type === 'hoy' ? 'var(--kairo-green)' : 'var(--kairo-muted)',
          }}
        >
          {count}
        </span>
      )}
    </div>
  )
}
