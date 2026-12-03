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

async function scheduleSavedReminder(db, reminder, scheduleNotif) {
  if (reminder.completed || !reminder.time || !scheduleNotif) return reminder
  try {
    const notifId = Math.floor(Math.random() * 1_999_999_999) + 1
    const saved = { ...reminder, notifId }
    // Guarda el ID antes de programar para poder cancelar el aviso al reabrir.
    await db.updateReminder(saved)
    await scheduleNotif(saved)
    return saved
  } catch (error) {
    console.error('[useReminders] Error preparando aviso:', error)
    return reminder
  }
}

const pendingWrites = new Map()

export function useReminders() {
  const {
    reminders,
    addReminder: ctxAdd,
    updateReminder: ctxUpdate,
    removeReminder: ctxRemove,
    showToast,
  } = useApp()

  const write = useCallback((id, message, operation) => {
    const previous = pendingWrites.get(id) ?? Promise.resolve()
    const result = previous.then(operation).catch(error => {
      console.error('[useReminders]', error)
      showToast(message, 'error')
      return null
    })
    pendingWrites.set(id, result)
    return result.finally(() => {
      if (pendingWrites.get(id) === result) pendingWrites.delete(id)
    })
  }, [showToast])

  const add = useCallback((fields, scheduleNotif) => {
    const reminder = {
      id: crypto.randomUUID(),
      title: fields.title.trim(),
      date: fields.date,
      time: fields.time || null,
      note: fields.note?.trim() || null,
      category: fields.category || 'personal',
      priority: fields.priority || 'media',
      completed: false,
      createdAt: Date.now(),
      notifId: null,
    }

    return write(reminder.id, 'No se pudo guardar', async () => {
      const db = await initDB()
      await db.addReminder(reminder)
      const saved = await scheduleSavedReminder(db, reminder, scheduleNotif)
      ctxAdd(saved)
      showToast('Recordatorio guardado')
      return saved
    })
  }, [write, ctxAdd, showToast])

  const update = useCallback((id, fields, cancelNotif, scheduleNotif) =>
    write(id, 'No se pudo actualizar', async () => {
      const db = await initDB()
      const existing = await db.getReminderById(id)
      if (!existing) return null
      const updated = {
        ...existing,
        title: fields.title.trim(),
        date: fields.date,
        time: fields.time || null,
        note: fields.note?.trim() || null,
        category: fields.category || existing.category,
        priority: fields.priority || existing.priority,
        notifId: null,
      }
      await db.updateReminder(updated)
      await cancelNotif?.(existing.notifId)
      const saved = await scheduleSavedReminder(db, updated, scheduleNotif)
      ctxUpdate(saved)
      showToast('Recordatorio actualizado')
      return saved
    }), [write, ctxUpdate, showToast])

  const remove = useCallback((id, cancelNotif) =>
    write(id, 'No se pudo eliminar', async () => {
      const db = await initDB()
      const existing = await db.getReminderById(id)
      if (!existing) return null
      await db.removeReminder(id)
      await cancelNotif?.(existing.notifId)
      ctxRemove(id)
      showToast('Recordatorio eliminado')
      return true
    }), [write, ctxRemove, showToast])

  const setCompleted = useCallback((id, cancelNotif, scheduleNotif, undo = false) =>
    write(id, 'No se pudo cambiar el estado', async () => {
      const db = await initDB()
      const existing = await db.getReminderById(id)
      if (!existing || (undo && !existing.completed)) return null

      const updated = { ...existing, completed: !existing.completed, notifId: null }
      await db.updateReminder(updated)
      await cancelNotif?.(existing.notifId)
      const saved = await scheduleSavedReminder(db, updated, scheduleNotif)
      ctxUpdate(saved)

      if (saved.completed) {
        const title = saved.title.length > 22 ? saved.title.slice(0, 22) + '…' : saved.title
        showToast(`Listo: ${title}`, 'success', {
          duration: 3500,
          actionLabel: 'Deshacer',
          onAction: () => setCompleted(id, cancelNotif, scheduleNotif, true),
        })
      }
      return saved
    }), [write, ctxUpdate, showToast])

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
    add, update, remove, toggle: setCompleted,
    getSections, getByDate, getDatesWithReminders,
    toLocalDateString, getDateOffset,
  }
}
