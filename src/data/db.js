// === src/data/db.js ===

/*
  Capa de acceso a IndexedDB de Kairo usando la librería `idb`.
  
  Por qué idb y no IndexedDB crudo:
  - idb convierte las APIs basadas en eventos en Promises/async-await
  - El bundle es ~2KB — prácticamente gratis
  - La API es casi idéntica a IndexedDB nativo, sin magia extra

  REGLA DE ACCESO: Solo los hooks (useReminders.js) llaman a estas
  funciones. Nunca un componente importa db.js directamente.
*/

import { openDB } from 'idb'

const DB_NAME    = 'kairo_db'
const DB_VERSION = 1
const STORE      = 'reminders'

// Instancia singleton de la base de datos — se inicializa una vez
let dbInstance = null

/*
  initDB — abre (o crea) la base de datos y devuelve todos los métodos CRUD.
  Se llama una vez en App.jsx al arrancar la app.
  Las llamadas posteriores devuelven la instancia ya abierta.
*/
export async function initDB() {
  if (!dbInstance) {
    dbInstance = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        /*
          Creación del schema en la primera apertura (o cuando
          DB_VERSION aumenta). Aquí definimos el store y sus índices.
        */
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: 'id' })

          // Índices para consultas eficientes sin escanear todo el store
          store.createIndex('by-date',      'date',      { unique: false })
          store.createIndex('by-category',  'category',  { unique: false })
          store.createIndex('by-completed', 'completed', { unique: false })
        }
      },
    })
  }

  /*
    Devolvemos un objeto con todos los métodos en lugar de
    exportar funciones sueltas — así es más fácil mockear en tests
    y queda claro qué operaciones expone esta capa.
  */
  return {
    getAllReminders,
    restoreReminders,
    getRemindersByDate,
    getReminderById,
    addReminder,
    updateReminder,
    removeReminder,
    getRemindersByDateRange,
  }
}

/*
  Obtiene todos los recordatorios ordenados por fecha (más reciente primero).
  Se usa en la carga inicial de App.jsx.
*/
async function getAllReminders() {
  const db = await getDB()
  const all = await db.getAll(STORE)
  // Ordenar por fecha y hora para que la lista sea consistente
  return all.sort(sortByDateTime)
}

/*
  Obtiene recordatorios de una fecha específica ("YYYY-MM-DD").
  Usa el índice by-date para evitar escanear toda la tabla.
*/
async function getRemindersByDate(dateString) {
  const db = await getDB()
  return db.getAllFromIndex(STORE, 'by-date', dateString)
}

/*
  Obtiene un recordatorio por su ID.
*/
async function getReminderById(id) {
  const db = await getDB()
  return db.get(STORE, id)
}

/*
  Agrega un nuevo recordatorio. Recibe el objeto completo con ID ya generado
  (generado con crypto.randomUUID() en useReminders.js).
  Devuelve el recordatorio tal como quedó guardado.
*/
async function addReminder(reminder) {
  const db = await getDB()
  await db.put(STORE, reminder)
  return reminder
}

/*
  Actualiza un recordatorio existente.
  put() en IndexedDB reemplaza el objeto completo si la key existe.
*/
async function updateReminder(reminder) {
  const db = await getDB()
  await db.put(STORE, reminder)
  return reminder
}

/*
  Elimina un recordatorio por su ID.
*/
async function removeReminder(id) {
  const db = await getDB()
  await db.delete(STORE, id)
}

/*
  Obtiene recordatorios en un rango de fechas (inclusive).
  dateFrom y dateTo son strings "YYYY-MM-DD".
  
  Usamos IDBKeyRange para aprovechar el índice by-date y
  no traer todo el store a memoria.
*/
async function getRemindersByDateRange(dateFrom, dateTo) {
  const db = await getDB()
  const range = IDBKeyRange.bound(dateFrom, dateTo)
  return db.getAllFromIndex(STORE, 'by-date', range)
}

// ─── Helpers internos ────────────────────────────────────────────────────────

/*
  Asegura que dbInstance esté inicializado.
  Permite llamar a las funciones CRUD sin haber llamado initDB explícitamente
  (aunque en producción siempre se llama desde App.jsx).
*/
async function getDB() {
  if (!dbInstance) {
    await initDB()
  }
  return dbInstance
}

/*
  Comparador para ordenar recordatorios por fecha y hora.
  Los recordatorios sin hora ("todo el día") van al final del día.
*/
function sortByDateTime(a, b) {
  if (a.date !== b.date) {
    return a.date < b.date ? -1 : 1
  }
  // Mismo día: con hora antes que sin hora
  if (!a.time && !b.time) return 0
  if (!a.time) return 1
  if (!b.time) return -1
  return a.time < b.time ? -1 : 1
}

async function restoreReminders(backup) {
  if (!Array.isArray(backup)) throw new Error('Formato de respaldo no válido')
  const records = backup.map(record => {
    if (!record || typeof record.id !== 'string' || !record.id ||
        typeof record.title !== 'string' || !record.title.trim() ||
        typeof record.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(record.date) ||
        (record.time != null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(record.time)) ||
        typeof record.completed !== 'boolean') {
      throw new Error('El respaldo contiene un recordatorio no válido')
    }
    return {
      id: record.id,
      title: record.title,
      date: record.date,
      time: record.time ?? null,
      completed: record.completed,
      note: typeof record.note === 'string' ? record.note : null,
      category: typeof record.category === 'string' ? record.category : 'personal',
      priority: typeof record.priority === 'string' ? record.priority : 'media',
      createdAt: Number.isFinite(record.createdAt) ? record.createdAt : Date.now(),
      notifId: null,
    }
  })

  const db = await getDB()
  const tx = db.transaction(STORE, 'readwrite')
  const done = tx.done
  let added = 0
  try {
    for (const record of records) {
      if (await tx.store.getKey(record.id) !== undefined) continue
      await tx.store.add(record)
      added++
    }
    await done
    return added
  } catch (error) {
    await done.catch(() => {})
    throw error
  }
}
