// === src/data/seed.js ===

/*
  seed.js — ya NO siembra datos automáticamente.
  
  La primera apertura de Kairo muestra el EmptyState limpio.
  El usuario crea sus propios recordatorios desde cero.
  
  Mantener el archivo por si en el futuro se quiere un
  modo "demo" explícito activado por el usuario.
*/

export async function seedIfEmpty() {
  // No sembrar nada — devolver array vacío para que
  // App.jsx muestre el EmptyState en la primera apertura
  return []
}
