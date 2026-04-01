// === src/components/reminders/ReminderList.jsx ===
// ACTUALIZADO — sección "Atrasados" antes de HOY

import { useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import SectionHeader from './SectionHeader'
import ReminderItem  from './ReminderItem'

export default function ReminderList({ sections, onToggle, onEdit, onDelete, isInitialLoad = false }) {
  const { overdue = [], today, tomorrow, upcoming } = sections

  const upcomingByDate = useMemo(() => {
    const map = new Map()
    for (const r of upcoming) {
      if (!map.has(r.date)) map.set(r.date, [])
      map.get(r.date).push(r)
    }
    return map
  }, [upcoming])

  let globalIdx = 0
  function renderItem(reminder, overdue = false) {
    const idx = isInitialLoad ? globalIdx++ : 0
    return (
      <ReminderItem
        key={reminder.id}
        reminder={reminder}
        index={idx}
        overdue={overdue}
        onToggle={onToggle}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    )
  }

  return (
    <div>
      <AnimatePresence initial={false}>

        {/* ── ATRASADOS ────────────────────────────────────── */}
        {overdue.length > 0 && (
          <motion.section key="atrasados" aria-label="Recordatorios atrasados">
            <SectionHeader type="atrasados" count={overdue.length} />
            <AnimatePresence>{overdue.map(r => renderItem(r, true))}</AnimatePresence>
          </motion.section>
        )}

        {/* ── HOY ──────────────────────────────────────────── */}
        {today.length > 0 && (
          <motion.section key="hoy" aria-label="Recordatorios de hoy">
            <SectionHeader type="hoy" count={today.length} />
            <AnimatePresence>{today.map(renderItem)}</AnimatePresence>
          </motion.section>
        )}

        {/* ── MAÑANA ───────────────────────────────────────── */}
        {tomorrow.length > 0 && (
          <motion.section key="manana" aria-label="Recordatorios de mañana">
            <SectionHeader type="mañana" count={tomorrow.length} />
            <AnimatePresence>{tomorrow.map(renderItem)}</AnimatePresence>
          </motion.section>
        )}

        {/* ── PRÓXIMOS ─────────────────────────────────────── */}
        {upcoming.length > 0 && (
          <motion.section key="proximos" aria-label="Próximos recordatorios">
            <SectionHeader type="proximos" count={upcoming.length} />
            {Array.from(upcomingByDate.entries()).map(([date, items]) => (
              <div key={date}>
                <SectionHeader type="proximos" date={date} />
                <AnimatePresence>{items.map(renderItem)}</AnimatePresence>
              </div>
            ))}
          </motion.section>
        )}

      </AnimatePresence>
    </div>
  )
}
