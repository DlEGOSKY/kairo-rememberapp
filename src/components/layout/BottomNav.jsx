// === src/components/layout/BottomNav.jsx ===
// ACTUALIZADO — badge de atrasados en tab Hoy, transición de dirección

import { motion } from 'framer-motion'
import { useApp }      from '../../context/AppContext'
import { useReminders } from '../../hooks/useReminders'

const TABS = [
  {
    id: 'home',
    label: 'Hoy',
    icon: ({ active }) => (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path
          d="M3 10.5L11 3.5L19 10.5V19C19 19.6 18.6 20 18 20H14V15H8V20H4C3.4 20 3 19.6 3 19V10.5Z"
          stroke={active ? 'var(--kairo-green)' : 'var(--kairo-muted)'}
          strokeWidth="1.6" strokeLinejoin="round" fill="none"
        />
      </svg>
    ),
  },
  {
    id: 'calendar',
    label: 'Calendario',
    icon: ({ active }) => (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <rect x="3" y="4" width="16" height="15" rx="2"
          stroke={active ? 'var(--kairo-green)' : 'var(--kairo-muted)'}
          strokeWidth="1.6"/>
        <path d="M3 9H19"
          stroke={active ? 'var(--kairo-green)' : 'var(--kairo-muted)'}
          strokeWidth="1.6" strokeLinecap="round"/>
        <path d="M7.5 2V6M14.5 2V6"
          stroke={active ? 'var(--kairo-green)' : 'var(--kairo-muted)'}
          strokeWidth="1.6" strokeLinecap="round"/>
        <circle cx="8" cy="14" r="1"
          fill={active ? 'var(--kairo-green)' : 'var(--kairo-muted)'}/>
        <circle cx="11" cy="14" r="1"
          fill={active ? 'var(--kairo-green)' : 'var(--kairo-muted)'}/>
        <circle cx="14" cy="14" r="1"
          fill={active ? 'var(--kairo-green)' : 'var(--kairo-muted)'}/>
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Ajustes',
    icon: ({ active }) => (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <circle cx="11" cy="11" r="2.5"
          stroke={active ? 'var(--kairo-green)' : 'var(--kairo-muted)'}
          strokeWidth="1.6"/>
        <path d="M11 2.5V4.5M11 17.5V19.5M19.5 11H17.5M4.5 11H2.5M17.3 4.7L15.9 6.1M6.1 15.9L4.7 17.3M17.3 17.3L15.9 15.9M6.1 6.1L4.7 4.7"
          stroke={active ? 'var(--kairo-green)' : 'var(--kairo-muted)'}
          strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
  },
]

export default function BottomNav() {
  const { screen, setScreen } = useApp()
  const { getSections }       = useReminders()
  const sections = getSections()
  const overdueCount = sections.overdue?.length ?? 0

  return (
    <nav
      className="flex items-center bg-kairo-surface dark:bg-kairo-dark-surface border-t border-kairo-border dark:border-kairo-dark-border pb-safe"
      role="navigation"
      aria-label="Navegación principal"
    >
      {TABS.map((tab) => {
        const active = screen === tab.id
        // Badge rojo solo en el tab Home cuando hay atrasados
        const showBadge = tab.id === 'home' && overdueCount > 0

        return (
          <motion.button
            key={tab.id}
            onClick={() => setScreen(tab.id)}
            className="flex-1 flex flex-col items-center gap-1 pt-3 pb-1 cursor-pointer focus-visible:outline-none relative"
            whileTap={{ scale: 0.88 }}
            transition={{ duration: 0.1 }}
            aria-label={tab.label}
            aria-current={active ? 'page' : undefined}
          >
            <div className="relative">
              <tab.icon active={active} />
              {/* Badge de atrasados */}
              {showBadge && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: 'var(--kairo-alta)' }}
                >
                  <span className="text-[9px] font-bold text-white leading-none">
                    {overdueCount > 9 ? '9+' : overdueCount}
                  </span>
                </motion.div>
              )}
            </div>

            <span
              className="text-[10px] font-semibold transition-colors duration-150"
              style={{ color: active ? 'var(--kairo-green)' : 'var(--kairo-muted)' }}
            >
              {tab.label}
            </span>

            {/* Indicador activo */}
            <motion.div
              className="w-1 h-1 rounded-full"
              animate={{
                backgroundColor: active ? 'var(--kairo-green)' : 'transparent',
                scale: active ? 1 : 0,
              }}
              transition={{ duration: 0.15 }}
            />
          </motion.button>
        )
      })}
    </nav>
  )
}
