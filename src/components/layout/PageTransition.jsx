// === src/components/layout/PageTransition.jsx ===
// ACTUALIZADO — transición con dirección según el tab seleccionado

import { motion } from 'framer-motion'

/*
  El orden de las pantallas es: home(0) → calendar(1) → settings(2)
  La animación desliza horizontalmente en la dirección correcta.
  prefers-reduced-motion: Framer Motion lo respeta automáticamente.
*/

const SCREEN_ORDER = { home: 0, calendar: 1, settings: 2 }

export default function PageTransition({ children, screenKey, prevScreen }) {
  const currentIdx = SCREEN_ORDER[screenKey]  ?? 0
  const prevIdx    = SCREEN_ORDER[prevScreen] ?? 0
  const direction  = currentIdx >= prevIdx ? 1 : -1

  const variants = {
    initial: {
      opacity: 0,
      x: direction * 28,
    },
    animate: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.22, ease: [0.25, 0.46, 0.45, 0.94] },
    },
    exit: {
      opacity: 0,
      x: direction * -20,
      transition: { duration: 0.16, ease: 'easeIn' },
    },
  }

  return (
    <motion.div
      key={screenKey}
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="absolute inset-0 overflow-hidden"
    >
      {children}
    </motion.div>
  )
}
