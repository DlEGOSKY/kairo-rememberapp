// === src/components/ui/Checkbox.jsx ===

/*
  Checkbox circular de Kairo con animación del check en SVG.
  
  Cuando se marca, el trazo del check se "dibuja" con pathLength
  de 0 a 1 en 250ms — la animación que hace que dar check
  a un recordatorio se sienta satisfactorio.
  
  Estado no marcado: círculo con borde kairo-border.
  Estado marcado:    círculo relleno verde + check blanco animado.
*/

import { motion } from 'framer-motion'

export default function Checkbox({ checked = false, onChange, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onChange}
      disabled={disabled}
      className="w-6 h-6 flex-shrink-0 rounded-full focus-visible:outline-none"
      style={{ WebkitTapHighlightColor: 'transparent' }}
      aria-checked={checked}
      role="checkbox"
      aria-label={checked ? 'Marcar como pendiente' : 'Marcar como completado'}
    >
      <motion.div
        className="w-6 h-6 rounded-full flex items-center justify-center"
        animate={{
          backgroundColor: checked
            ? 'var(--kairo-green)'
            : 'transparent',
          borderColor: checked
            ? 'var(--kairo-green)'
            : 'var(--kairo-border)',
          borderWidth: '1.5px',
          borderStyle: 'solid',
        }}
        transition={{ duration: 0.15 }}
      >
        {/* SVG del check — solo visible cuando está marcado */}
        <svg
          width="13" height="13"
          viewBox="0 0 13 13"
          fill="none"
          aria-hidden="true"
        >
          <motion.path
            d="M2.5 6.5L5.5 9.5L10.5 3.5"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            /*
              pathLength anima el "dibujado" del trazo.
              0 = invisible, 1 = trazo completo.
              Esto es lo que hace la animación se sienta
              premium en lugar de un simple fade.
            */
            initial={false}
            animate={{
              pathLength: checked ? 1 : 0,
              opacity:    checked ? 1 : 0,
            }}
            transition={{
              pathLength: { duration: 0.25, ease: 'easeOut' },
              opacity:    { duration: 0.1 },
            }}
          />
        </svg>
      </motion.div>
    </button>
  )
}
