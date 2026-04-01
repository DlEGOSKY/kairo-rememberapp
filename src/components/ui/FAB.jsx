// === src/components/ui/FAB.jsx ===

/*
  Botón de acción flotante (FAB) de Kairo.
  
  Posicionado en la esquina inferior derecha de la pantalla,
  encima de la BottomNav pero respetando su altura.
  
  Color sólido kairo-green — sin gradientes.
  Sombra solo en tema claro (en oscuro desaparece para
  no crear el efecto de "luz desde abajo" que se ve artificial).
  
  Active: scale-95 en 80ms para dar feedback táctil visual
  incluso cuando el haptic no está disponible.
*/

import { motion } from 'framer-motion'

export default function FAB({ onPress }) {
  return (
    <motion.button
      type="button"
      onClick={onPress}
      className="
        absolute bottom-4 right-4
        w-14 h-14
        rounded-full
        bg-kairo-green dark:bg-kairo-dark-green
        flex items-center justify-center
        focus-visible:outline-none
        z-10
      "
      style={{
        // Sombra solo en tema claro — sutil, no decorativa
        boxShadow: document.documentElement.classList.contains('dark')
          ? 'none'
          : '0 4px 20px rgba(45,158,107,0.35)',
      }}
      whileTap={{ scale: 0.92 }}
      whileHover={{ scale: 1.04 }}
      transition={{ duration: 0.08, ease: 'easeOut' }}
      aria-label="Agregar recordatorio"
    >
      {/* SVG inline de plus — nunca un emoji ni caracter unicode */}
      <svg
        width="22" height="22"
        viewBox="0 0 22 22"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M11 4V18M4 11H18"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </motion.button>
  )
}
