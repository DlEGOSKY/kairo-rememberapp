// === src/components/reminders/EmptyState.jsx ===
// ACTUALIZADO — ilustración más expresiva, layout más generoso

import { motion } from 'framer-motion'

/*
  Ilustración SVG de estado vacío.
  Concepto: una hoja de papel en blanco con una pluma — 
  invitación directa a escribir el primer recordatorio.
  Minimalista, trazo limpio, sin emojis.
*/
function EmptyIllustration() {
  return (
    <svg
      width="140" height="140"
      viewBox="0 0 140 140"
      fill="none"
      aria-hidden="true"
    >
      {/* Círculo de fondo */}
      <circle cx="70" cy="70" r="62" fill="var(--kairo-elevated)" />

      {/* Hoja de papel — ligeramente inclinada */}
      <g transform="rotate(-6 70 70)">
        <rect
          x="40" y="30" width="58" height="74" rx="6"
          fill="var(--kairo-surface)"
          stroke="var(--kairo-border)"
          strokeWidth="1.5"
        />
        {/* Líneas de texto vacías */}
        <rect x="52" y="50" width="34" height="3" rx="1.5" fill="var(--kairo-border)" />
        <rect x="52" y="60" width="26" height="3" rx="1.5" fill="var(--kairo-border)" opacity="0.7" />
        <rect x="52" y="70" width="30" height="3" rx="1.5" fill="var(--kairo-border)" opacity="0.5" />
        <rect x="52" y="80" width="20" height="3" rx="1.5" fill="var(--kairo-border)" opacity="0.3" />
      </g>

      {/* Pluma / lápiz — diagonal */}
      <g transform="rotate(35 85 55)">
        {/* Cuerpo del lápiz */}
        <rect x="82" y="34" width="8" height="36" rx="2"
          fill="var(--kairo-green)" opacity="0.9" />
        {/* Punta */}
        <path d="M82 70 L86 80 L90 70Z"
          fill="var(--kairo-elevated)"
          stroke="var(--kairo-border)"
          strokeWidth="1"
        />
        {/* Punta de grafito */}
        <path d="M84.5 76 L86 80 L87.5 76Z"
          fill="var(--kairo-text)" opacity="0.4"
        />
        {/* Borrador */}
        <rect x="82" y="30" width="8" height="6" rx="1.5"
          fill="var(--kairo-alta)" opacity="0.5"
        />
        {/* Aro del borrador */}
        <rect x="82" y="35" width="8" height="2"
          fill="var(--kairo-muted)" opacity="0.4"
        />
      </g>

      {/* Destello verde — punto de acción */}
      <circle cx="42" cy="100" r="5" fill="var(--kairo-green)" opacity="0.2" />
      <circle cx="102" cy="38" r="3" fill="var(--kairo-green)" opacity="0.15" />
    </svg>
  )
}

export default function EmptyState({ onAdd }) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center flex-1 px-8"
      style={{ paddingTop: '10%', paddingBottom: '5%' }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.5, ease: [0.34, 1.2, 0.64, 1] }}
      >
        <EmptyIllustration />
      </motion.div>

      <motion.div
        className="flex flex-col items-center gap-3 mt-6"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.35 }}
      >
        <h3 className="font-display text-2xl text-kairo-text dark:text-kairo-dark-text text-center">
          Nada por aquí
        </h3>
        <p className="text-sm text-center text-kairo-muted dark:text-kairo-dark-muted leading-relaxed max-w-[200px]">
          Tu primer recordatorio está a un tap de distancia.
        </p>
      </motion.div>

      <motion.button
        type="button"
        onClick={onAdd}
        className="mt-8 bg-kairo-green dark:bg-kairo-dark-green text-white font-semibold text-sm px-8 py-3.5 rounded-2xl focus-visible:outline-none"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.3 }}
        whileTap={{ scale: 0.96 }}
      >
        Agregar recordatorio
      </motion.button>
    </motion.div>
  )
}
