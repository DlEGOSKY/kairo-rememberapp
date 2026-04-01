// === src/hooks/useReminders.js ===
// ACTUALIZADO — toggle con deshacer en 3.5s antes de persistir

import { useCallback } from 'react'
import { useApp }  from '../context/AppContext'
import { initDB }  from '../data/db'

function toLocalDateString(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getDateOffset(offsetDays) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return toLocalDateString(d)
}

export function useReminders() {
  const {
    reminders,
    addReminder: ctxAdd,
    updateReminder: ctxUpdate,
    removeReminder: ctxRemove,
    toggleReminder: ctxToggle,
    showToast,
    hideToast,
  } = useApp()

  // ─── Agregar ──────────────────────────────────────────────────────────────

  const add = useCallback(async (fields, scheduleNotif) => {
    const reminder = {
      id:        crypto.randomUUID(),
      title:     fields.title.trim(),
      date:      fields.date,
      time:      fields.time || null,
      note:      fields.note?.trim() || null,
      category:  fields.category  || 'personal',
      priority:  fields.priority  || 'media',
      completed: false,
      createdAt: Date.now(),
      notifId:   null,
    }
    let notifId = null
    if (reminder.time && scheduleNotif) notifId = await scheduleNotif(reminder)
    reminder.notifId = notifId

    ctxAdd(reminder)
    try {
      const { addReminder } = await initDB()
      await addReminder(reminder)
    } catch (e) {
      console.error('[useReminders] add error:', e)
      showToast('No se pudo guardar', 'error')
    }
    showToast('Recordatorio guardado')
    return reminder
  }, [ctxAdd, showToast])

  // ─── Editar ───────────────────────────────────────────────────────────────

  const update = useCallback(async (id, fields, cancelNotif, scheduleNotif) => {
    const existing = reminders.find(r => r.id === id)
    if (!existing) return
    if (existing.notifId && cancelNotif) await cancelNotif(existing.notifId)
    const updated = {
      ...existing,
      title:    fields.title.trim(),
      date:     fields.date,
      time:     fields.time || null,
      note:     fields.note?.trim() || null,
      category: fields.category || existing.category,
      priority: fields.priority || existing.priority,
      notifId:  null,
    }
    if (updated.time && scheduleNotif) updated.notifId = await scheduleNotif(updated)
    ctxUpdate(updated)
    try {
      const { updateReminder } = await initDB()
      await updateReminder(updated)
    } catch (e) {
      console.error('[useReminders] update error:', e)
      showToast('No se pudo actualizar', 'error')
    }
    showToast('Recordatorio actualizado')
    return updated
  }, [reminders, ctxUpdate, showToast])

  // ─── Eliminar ─────────────────────────────────────────────────────────────

  const remove = useCallback(async (id, cancelNotif) => {
    const existing = reminders.find(r => r.id === id)
    if (existing?.notifId && cancelNotif) await cancelNotif(existing.notifId)
    ctxRemove(id)
    try {
      const { removeReminder } = await initDB()
      await removeReminder(id)
    } catch (e) {
      console.error('[useReminders] remove error:', e)
    }
    showToast('Recordatorio eliminado')
  }, [reminders, ctxRemove, showToast])

  // ─── Toggle con DESHACER ──────────────────────────────────────────────────
  /*
    Patrón optimistic con ventana de deshacer:
    1. Actualiza el estado en memoria de inmediato (la UI responde al instante)
    2. Muestra Toast con botón "Deshacer" durante 3.5s
    3a. Si el usuario NO toca nada → persiste en IndexedDB al completar el timer
    3b. Si el usuario toca "Deshacer" → revierte el estado en memoria, no escribe nada

    Esto evita el caso "completé por error" sin necesidad de confirmación modal.
  */
  const toggle = useCallback(async (id, cancelNotif) => {
    const existing = reminders.find(r => r.id === id)
    if (!existing) return

    const willBeCompleted = !existing.completed

    // Cancelar notificación si se está completando
    if (willBeCompleted && existing.notifId && cancelNotif) {
      await cancelNotif(existing.notifId)
    }

    const updated = {
      ...existing,
      completed: willBeCompleted,
      notifId:   willBeCompleted ? null : existing.notifId,
    }

    // Optimistic update inmediato
    ctxToggle(id)

    if (willBeCompleted) {
      // Mostrar toast con Deshacer
      let undone = false

      showToast(
        `Listo: ${existing.title.length > 22 ? existing.title.slice(0, 22) + '…' : existing.title}`,
        'success',
        {
          duration: 3500,
          actionLabel: 'Deshacer',
          onAction: () => {
            undone = true
            // Revertir en memoria — ctxToggle alterna, así que llamarlo de nuevo lo deshace
            ctxToggle(id)
          },
        }
      )

      // Persistir en DB solo si no se deshizo en los 3.5s
      setTimeout(async () => {
        if (undone) return
        try {
          const { updateReminder } = await initDB()
          await updateReminder(updated)
        } catch (e) {
          console.error('[useReminders] toggle persist error:', e)
        }
      }, 3600) // 100ms de margen tras el dismiss del toast

    } else {
      // Desmarcar: persiste inmediatamente, sin toast (acción intencional)
      try {
        const { updateReminder } = await initDB()
        await updateReminder(updated)
      } catch (e) {
        console.error('[useReminders] toggle error:', e)
      }
    }
  }, [reminders, ctxToggle, showToast])

  // ─── Secciones ────────────────────────────────────────────────────────────

  const getSections = useCallback(() => {
    const today    = toLocalDateString()
    const tomorrow = getDateOffset(1)
    const in7days  = getDateOffset(7)
    const pending  = reminders.filter(r => !r.completed)

    const overdueItems  = []
    const todayItems    = []
    const tomorrowItems = []
    const upcomingItems = []

    for (const r of pending) {
      if      (r.date < today)                           overdueItems.push(r)
      else if (r.date === today)                         todayItems.push(r)
      else if (r.date === tomorrow)                      tomorrowItems.push(r)
      else if (r.date > tomorrow && r.date <= in7days)   upcomingItems.push(r)
    }

    const byTime = (a, b) => {
      if (!a.time && !b.time) return 0
      if (!a.time) return 1
      if (!b.time) return -1
      return a.time < b.time ? -1 : 1
    }
    const byDateThenTime = (a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1
      return byTime(a, b)
    }

    return {
      overdue:  overdueItems.sort(byDateThenTime),
      today:    todayItems.sort(byTime),
      tomorrow: tomorrowItems.sort(byTime),
      upcoming: upcomingItems.sort(byDateThenTime),
    }
  }, [reminders])

  const getByDate = useCallback((dateString) =>
    reminders.filter(r => r.date === dateString)
  , [reminders])

  const getDatesWithReminders = useCallback(() => {
    const map = new Map()
    for (const r of reminders) {
      if (!map.has(r.date)) map.set(r.date, [])
      map.get(r.date).push(r)
    }
    return map
  }, [reminders])

  return {
    reminders,
    add, update, remove, toggle,
    getSections, getByDate, getDatesWithReminders,
    toLocalDateString, getDateOffset,
  }
}
