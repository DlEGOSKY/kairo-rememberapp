// === src/hooks/useNotifications.js ===

/*
  Hook de notificaciones locales de Kairo.
  
  Usa @capacitor/local-notifications para programar alertas.
  En web (desarrollo), las notificaciones usan la Web Notifications API
  como fallback — así se puede probar sin necesitar un dispositivo físico.

  Contrato con useReminders.js:
  - schedule(reminder) → devuelve notifId (number) o null
  - cancel(notifId)    → cancela la notificación programada
  - requestPermission() → solicita permiso al usuario
*/

import { useCallback } from 'react'
import { useApp } from '../context/AppContext'

/*
  Calcula el Date de la notificación:
  N minutos antes de la hora del recordatorio en la fecha local.
*/
function getNotificationDate(reminder, advanceMinutes) {
  const [year, month, day] = reminder.date.split('-').map(Number)
  const [hours, minutes]   = reminder.time.split(':').map(Number)

  const reminderDate = new Date(year, month - 1, day, hours, minutes, 0)
  const notifDate    = new Date(reminderDate.getTime() - advanceMinutes * 60 * 1000)

  return notifDate
}

/*
  Texto de la notificación en tono conversacional.
  "En 15 min: Psicología" — no "Recordatorio: evento próximo"
*/
function buildNotifText(reminder, advanceMinutes) {
  const mins = advanceMinutes
  if (mins < 60) {
    return `En ${mins} min: ${reminder.title}`
  }
  const hours = Math.floor(mins / 60)
  return `En ${hours}h: ${reminder.title}`
}

export function useNotifications() {
  const { settings, updateSetting } = useApp()

  // ─── Solicitar permiso ────────────────────────────────────────────────────

  const requestPermission = useCallback(async () => {
    try {
      if (isCapacitorNative()) {
        const { LocalNotifications } = await import('@capacitor/local-notifications')
        const { display } = await LocalNotifications.requestPermissions()
        const granted = display === 'granted'
        updateSetting('notificationsEnabled', granted)
        return granted
      } else {
        // Web fallback
        const result = await Notification.requestPermission()
        const granted = result === 'granted'
        updateSetting('notificationsEnabled', granted)
        return granted
      }
    } catch (err) {
      console.error('[useNotifications] Error solicitando permiso:', err)
      return false
    }
  }, [updateSetting])

  // ─── Programar notificación ───────────────────────────────────────────────

  const schedule = useCallback(async (reminder) => {
    if (!reminder.time || reminder.completed || !settings.notificationsEnabled) return null

    const advanceMinutes = settings.defaultAdvanceMinutes ?? 15
    const notifDate      = getNotificationDate(reminder, advanceMinutes)

    // No programar si la notificación sería en el pasado
    if (notifDate <= new Date()) return null

    const notifId = reminder.notifId
    const body    = buildNotifText(reminder, advanceMinutes)

    try {
      if (isCapacitorNative()) {
        const { LocalNotifications } = await import('@capacitor/local-notifications')
        const { display } = await LocalNotifications.checkPermissions()
        if (display !== 'granted') return null
        await LocalNotifications.schedule({
          notifications: [{
            id:    notifId,
            title: 'Kairo',
            body,
            schedule: { at: notifDate },
            // El smallIcon y iconColor se configuran en capacitor.config.json
            extra: { reminderId: reminder.id },
          }],
        })
      } else {
        // Web fallback: setTimeout para simular la notificación
        if (!scheduleWebNotification(notifId, body, notifDate)) return null
      }

      return notifId
    } catch (err) {
      console.error('[useNotifications] Error programando notificación:', err)
      return null
    }
  }, [settings.notificationsEnabled, settings.defaultAdvanceMinutes])

  // ─── Cancelar notificación ────────────────────────────────────────────────

  const cancel = useCallback(async (notifId) => {
    if (!notifId) return

    try {
      if (isCapacitorNative()) {
        const { LocalNotifications } = await import('@capacitor/local-notifications')
        await LocalNotifications.cancel({ notifications: [{ id: notifId }] })
      } else {
        cancelWebNotification(notifId)
      }
    } catch (err) {
      console.error('[useNotifications] Error cancelando notificación:', err)
    }
  }, [])

  const cancelPending = useCallback(async () => {
    if (isCapacitorNative()) {
      const { LocalNotifications } = await import('@capacitor/local-notifications')
      const { notifications } = await LocalNotifications.getPending()
      if (notifications.length) {
        await LocalNotifications.cancel({
          notifications: notifications.map(({ id }) => ({ id })),
        })
      }
      return
    }

    for (const id of webNotifTimeouts.keys()) cancelWebNotification(id)
  }, [])

  return {
    schedule,
    cancel,
    cancelPending,
    isNative: isCapacitorNative(),
    requestPermission,
    notificationsEnabled: settings.notificationsEnabled,
  }
}

// ─── Helpers internos ────────────────────────────────────────────────────────

function isCapacitorNative() {
  return typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.()
}

/*
  Web fallback: usa setTimeout + Web Notifications API.
  Solo para desarrollo — en producción (APK) siempre va por Capacitor.
*/
const webNotifTimeouts = new Map()

function scheduleWebNotification(notifId, body, notifDate) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return

  const delay = notifDate.getTime() - Date.now()
  if (delay <= 0) return

  const timeoutId = setTimeout(() => {
    new Notification('Kairo', { body, icon: '/icons/icon-192.png' })
    webNotifTimeouts.delete(notifId)
  }, delay)

  webNotifTimeouts.set(notifId, timeoutId)
  return true
}

function cancelWebNotification(notifId) {
  const timeoutId = webNotifTimeouts.get(notifId)
  if (timeoutId) {
    clearTimeout(timeoutId)
    webNotifTimeouts.delete(notifId)
  }
}
