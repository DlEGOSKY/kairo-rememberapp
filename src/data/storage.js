// === src/data/storage.js ===

/*
  Capa de acceso a Capacitor Preferences para los ajustes de Kairo.
  
  Por qué Capacitor Preferences y no localStorage:
  - En Android nativo, Preferences usa SharedPreferences del sistema
  - No se borra cuando el usuario limpia el caché del browser
  - API async consistente con el resto de la app

  Fallback a localStorage para desarrollo web (npm run dev),
  donde el plugin de Capacitor no está disponible.
  La interfaz es idéntica en ambos casos — los hooks no saben
  cuál de los dos se está usando.
*/

const SETTINGS_KEY = 'kairo_settings'

// Ajustes por defecto — se usan si no hay nada guardado
const DEFAULT_SETTINGS = {
  theme:                 'system',
  notificationsEnabled:  false,
  defaultAdvanceMinutes: 15,
  haptics:               true,
  onboarded:             false,
}

/*
  Detecta si Capacitor está disponible en tiempo de ejecución.
  En desarrollo web (Vite dev server) no estará disponible.
*/
function isCapacitorAvailable() {
  return typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.()
}

/*
  loadSettings — lee los ajustes guardados.
  Devuelve el objeto de settings o null si no hay nada guardado.
*/
export async function loadSettings() {
  try {
    if (isCapacitorAvailable()) {
      const { Preferences } = await import('@capacitor/preferences')
      const { value } = await Preferences.get({ key: SETTINGS_KEY })
      if (!value) return DEFAULT_SETTINGS
      return { ...DEFAULT_SETTINGS, ...JSON.parse(value) }
    } else {
      // Fallback web
      const raw = localStorage.getItem(SETTINGS_KEY)
      if (!raw) return DEFAULT_SETTINGS
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
    }
  } catch (error) {
    console.error('[storage] Error leyendo ajustes:', error)
    return DEFAULT_SETTINGS
  }
}

/*
  saveSettings — persiste el objeto de settings completo.
  Siempre guarda el objeto completo (no hace merge aquí —
  el merge lo hace useSettings.js antes de llamar a esta función).
*/
export async function saveSettings(settings) {
  try {
    const serialized = JSON.stringify(settings)
    if (isCapacitorAvailable()) {
      const { Preferences } = await import('@capacitor/preferences')
      await Preferences.set({ key: SETTINGS_KEY, value: serialized })
    } else {
      localStorage.setItem(SETTINGS_KEY, serialized)
    }
  } catch (error) {
    console.error('[storage] Error guardando ajustes:', error)
  }
}

/*
  clearSettings — elimina todos los ajustes (usado en reset de la app).
*/
export async function clearSettings() {
  try {
    if (isCapacitorAvailable()) {
      const { Preferences } = await import('@capacitor/preferences')
      await Preferences.remove({ key: SETTINGS_KEY })
    } else {
      localStorage.removeItem(SETTINGS_KEY)
    }
  } catch (error) {
    console.error('[storage] Error limpiando ajustes:', error)
  }
}

export { DEFAULT_SETTINGS }
