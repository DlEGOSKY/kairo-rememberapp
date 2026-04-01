// === src/components/ui/BottomSheet.jsx ===
// ACTUALIZADO — modal centrado en desktop, sheet deslizable en móvil

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const DRAG_CLOSE_THRESHOLD    = 80
const DRAG_VELOCITY_THRESHOLD = 500

/*
  Detecta si estamos en desktop (≥1100px) para cambiar el comportamiento:
  - Móvil/tablet: sheet que sube desde abajo, arrastrable
  - Desktop: modal centrado con animación de escala, sin drag
*/
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 1100)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1100px)')
    const h  = e => setIsDesktop(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])
  return isDesktop
}

export default function BottomSheet({ open, onClose, children }) {
  const scrollRef  = useRef(null)
  const isDesktop  = useIsDesktop()
  const [keyboardHeight, setKeyboardHeight] = useState(0)

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'

    // Keyboard avoidance solo en móvil — en desktop no hay teclado virtual
    if (!isDesktop) {
      function onViewportResize() {
        const vv = window.visualViewport
        if (!vv) return
        const gap = window.innerHeight - vv.height - vv.offsetTop
        setKeyboardHeight(Math.max(0, gap))
      }
      window.visualViewport?.addEventListener('resize',  onViewportResize)
      window.visualViewport?.addEventListener('scroll',  onViewportResize)
      return () => {
        document.body.style.overflow = ''
        window.visualViewport?.removeEventListener('resize',  onViewportResize)
        window.visualViewport?.removeEventListener('scroll',  onViewportResize)
        setKeyboardHeight(0)
      }
    }

    return () => { document.body.style.overflow = '' }
  }, [open, isDesktop])

  function handleDragEnd(_, info) {
    if (isDesktop) return
    const shouldClose =
      info.offset.y   > DRAG_CLOSE_THRESHOLD ||
      info.velocity.y > DRAG_VELOCITY_THRESHOLD
    if (shouldClose) onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay — idéntico en ambos modos */}
          <motion.div
            className="fixed inset-0 bg-black/50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
          />

          {isDesktop ? (
            /* ── DESKTOP — modal centrado ───────────────────── */
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
            >
              <motion.div
                className="pointer-events-auto w-full bg-kairo-elevated dark:bg-kairo-dark-elevated rounded-3xl flex flex-col overflow-hidden"
                style={{ maxWidth: '560px', maxHeight: '88dvh' }}
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1,    y: 0 }}
                exit={{ opacity: 0,    scale: 0.96, y: 8 }}
                transition={{ duration: 0.22, ease: [0.34, 1.1, 0.64, 1] }}
                role="dialog"
                aria-modal="true"
              >
                <div
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto scroll-area"
                >
                  {children}
                </div>
              </motion.div>
            </motion.div>
          ) : (
            /* ── MÓVIL — sheet deslizable desde abajo ────────── */
            <motion.div
              className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-[430px] bg-kairo-elevated dark:bg-kairo-dark-elevated rounded-t-[1.75rem] flex flex-col overflow-hidden"
              style={{
                maxHeight: '92dvh',
                paddingBottom: keyboardHeight > 0 ? `${keyboardHeight}px` : undefined,
                transition: keyboardHeight > 0 ? 'padding-bottom 0.22s ease' : undefined,
              }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              drag="y"
              dragConstraints={{ top: 0 }}
              dragElastic={{ top: 0, bottom: 0.3 }}
              onDragEnd={handleDragEnd}
              role="dialog"
              aria-modal="true"
            >
              {/* Handle — solo en móvil */}
              <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
                <div className="w-8 h-1 rounded-full bg-kairo-border dark:bg-kairo-dark-border" />
              </div>

              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto scroll-area"
                onPointerDown={e => e.stopPropagation()}
              >
                {children}
              </div>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  )
}
