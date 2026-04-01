// === src/hooks/useHaptics.js ===

/*
  Hook de feedback táctil de Kairo.
  
  Encapsula @capacitor/haptics para que los componentes no
  sepan si están en un dispositivo nativo o en web.
  En web, el fallback es el Vibration API del browser.
  
  Si el usuario desactivó la vibración en Ajustes,
  todas las llamadas son no-op sin necesidad de condicionales
  en los componentes que lo usan.

  Tres niveles de feedback para distintas acciones:
  - light:   tap suave (checkboxes, selección de opciones)
  - medium:  confirmación (guardar, eliminar)
  - heavy:   acción destructiva (eliminar con confirmación)
*/

import { useCallback } from 'react'
import { useApp } from '../context/AppContext'

export function useHaptics() {
  const { settings } = useApp()

  const trigger = useCallback(async (style = 'light') => {
    // No-op si el usuario desactivó la vibración
    if (!settings.haptics) return

    try {
      if (isCapacitorNative()) {
        const { Haptics, ImpactStyle } = await import('@capacitor/haptics')

        const styleMap = {
          light:  ImpactStyle.Light,
          medium: ImpactStyle.Medium,
          heavy:  ImpactStyle.Heavy,
        }

        await Haptics.impact({ style: styleMap[style] ?? ImpactStyle.Light })
      } else {
        // Web fallback usando Vibration API
        // Duración en ms según intensidad
        const durationMap = { light: 10, medium: 20, heavy: 40 }
        if ('vibrate' in navigator) {
          navigator.vibrate(durationMap[style] ?? 10)
        }
      }
    } catch {
      // La vibración nunca debe romper la app — silencioso
    }
  }, [settings.haptics])

  return {
    // Helpers con nombres semánticos para los componentes
    tapLight:  () => trigger('light'),
    tapMedium: () => trigger('medium'),
    tapHeavy:  () => trigger('heavy'),
  }
}

function isCapacitorNative() {
  return typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.()
}
