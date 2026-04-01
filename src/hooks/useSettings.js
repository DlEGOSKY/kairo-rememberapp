// === src/hooks/useSettings.js ===

/*
  Hook de ajustes de Kairo.
  
  Lee del Context global (que ya cargó desde storage.js al arrancar)
  y escribe en Context + Capacitor Preferences de forma sincronizada.
  
  El componente SettingsScreen solo llama a este hook —
  nunca importa storage.js directamente.
*/

import { useCallback } from 'react'
import { useApp } from '../context/AppContext'
import { saveSettings } from '../data/storage'

export function useSettings() {
  const { settings, updateSetting, setSettings, showToast } = useApp()

  /*
    updateOne — actualiza un solo ajuste y lo persiste.
    Es el método principal que usan los controles de SettingsScreen.
  */
  const updateOne = useCallback(async (key, value) => {
    // Optimistic update en el Context
    updateSetting(key, value)

    // Persistir el objeto completo con el cambio aplicado
    try {
      await saveSettings({ ...settings, [key]: value })
    } catch (err) {
      console.error('[useSettings] Error guardando ajuste:', err)
      showToast('No se pudo guardar el ajuste', 'error')
    }
  }, [settings, updateSetting, showToast])

  /*
    resetAll — vuelve todos los ajustes al valor por defecto.
    Usado en SettingsScreen como opción de "Restablecer".
  */
  const resetAll = useCallback(async () => {
    const { DEFAULT_SETTINGS } = await import('../data/storage')
    setSettings(DEFAULT_SETTINGS)
    await saveSettings(DEFAULT_SETTINGS)
    showToast('Ajustes restablecidos')
  }, [setSettings, showToast])

  return {
    settings,
    updateOne,
    resetAll,
  }
}
