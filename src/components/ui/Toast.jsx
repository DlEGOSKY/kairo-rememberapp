// === src/components/ui/Toast.jsx ===
// ACTUALIZADO — soporte para acción de deshacer

import { motion } from 'framer-motion'

/*
  Toast global de Kairo.
  
  Soporta un botón de acción opcional (onAction + actionLabel)
  usado para el "Deshacer" al completar un recordatorio.
  
  Posición: sobre la BottomNav pero sin taparla innecesariamente.
  Usa bottom fijo calculado para quedar justo encima de la nav.
*/

const TYPE_CONFIG = {
  success: {
    bg:   'var(--kairo-green)',
    text: '#ffffff',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="7" fill="rgba(255,255,255,0.2)"/>
        <path d="M4.5 8L7 10.5L11.5 5.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  error: {
    bg:   'var(--kairo-alta)',
    text: '#ffffff',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="7" fill="rgba(255,255,255,0.2)"/>
        <path d="M5.5 5.5L10.5 10.5M10.5 5.5L5.5 10.5" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  info: {
    bg:   'var(--kairo-elevated)',
    text: 'var(--kairo-text)',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="7" stroke="var(--kairo-muted)" strokeWidth="1.4"/>
        <path d="M8 7v4" stroke="var(--kairo-muted)" strokeWidth="1.8" strokeLinecap="round"/>
        <circle cx="8" cy="5" r="0.8" fill="var(--kairo-muted)"/>
      </svg>
    ),
  },
}

export default function Toast({
  message,
  type = 'success',
  onAction = null,    // callback para "Deshacer"
  actionLabel = null, // texto del botón de acción
}) {
  const cfg = TYPE_CONFIG[type] ?? TYPE_CONFIG.info

  return (
    <motion.div
      className="fixed bottom-24 left-1/2 z-50 pointer-events-auto"
      style={{ x: '-50%' }}
      initial={{ opacity: 0, y: 16, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.94 }}
      transition={{ duration: 0.24, ease: [0.34, 1.2, 0.64, 1] }}
      role="status"
      aria-live="polite"
    >
      <div
        className="flex items-center gap-2.5 pl-4 rounded-2xl shadow-xl"
        style={{
          backgroundColor: cfg.bg,
          color: cfg.text,
          // Padding derecho condicional: si hay acción, el botón lleva el padding
          paddingRight: onAction ? '6px' : '16px',
          paddingTop: '12px',
          paddingBottom: '12px',
          whiteSpace: 'nowrap',
        }}
      >
        {cfg.icon}
        <span className="text-sm font-medium">{message}</span>

        {/* Botón de acción — "Deshacer" */}
        {onAction && actionLabel && (
          <>
            {/* Divisor vertical */}
            <div
              className="w-px self-stretch mx-1"
              style={{ backgroundColor: 'rgba(255,255,255,0.25)' }}
            />
            <motion.button
              type="button"
              onClick={onAction}
              whileTap={{ scale: 0.93 }}
              className="text-sm font-bold px-3 py-1.5 rounded-xl focus-visible:outline-none"
              style={{
                color: cfg.text,
                backgroundColor: 'rgba(255,255,255,0.18)',
              }}
            >
              {actionLabel}
            </motion.button>
          </>
        )}
      </div>
    </motion.div>
  )
}
