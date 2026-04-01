// === src/components/layout/StatusBar.jsx ===

/*
  Manejo de la barra de estado nativa de Kairo.
  
  En Android nativo (vía Capacitor), configura:
  - overlaysWebView: true → la app ocupa toda la pantalla
  - Color de fondo según el tema activo
  - Estilo del texto/íconos (claro u oscuro)
  
  Se monta una sola vez en App.jsx y reacciona a cambios de tema.
  En web no hace nada — es un no-op seguro.
*/

import { useEffect } from 'react'

function isCapacitorNative() {
  return typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.()
}

export default function StatusBar({ isDark }) {
  useEffect(() => {
    if (!isCapacitorNative()) return

    async function configure() {
      try {
        const { StatusBar, Style } = await import('@capacitor/status-bar')

        // overlaysWebView permite que el contenido vaya detrás de la status bar
        // El padding top se maneja con env(safe-area-inset-top) en CSS
        await StatusBar.setOverlaysWebView({ overlay: true })

        // En tema oscuro: íconos claros. En tema claro: íconos oscuros.
        await StatusBar.setStyle({
          style: isDark ? Style.Dark : Style.Light,
        })

        // Color de fondo de la status bar (solo Android)
        await StatusBar.setBackgroundColor({
          color: isDark ? '#0F0F0D' : '#F7F6F2',
        })
      } catch (err) {
        // No crítico — si falla la app sigue funcionando
        console.warn('[StatusBar] No se pudo configurar:', err)
      }
    }

    configure()
  }, [isDark])

  // Este componente no renderiza nada — solo efectos
  return null
}
