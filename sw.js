// === sw.js ===

/*
  Service Worker de Kairo — estrategia cache-first.
  Kairo funciona 100% offline: todos los assets se cachean
  en la instalación. Las peticiones van primero al cache;
  solo si no hay respuesta va a la red (esto no ocurre en
  runtime porque no hay peticiones de red de datos).

  Incrementar CACHE_VERSION fuerza la eliminación del cache
  viejo y la descarga de assets frescos.
*/

const CACHE_VERSION = 'kairo-v1'
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
]

// Instalación: cachear assets estáticos
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE)
    })
  )
  // Activar inmediatamente sin esperar a que se cierren tabs viejas
  self.skipWaiting()
})

// Activación: limpiar caches de versiones anteriores
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      )
    )
  )
  self.clients.claim()
})

// Fetch: cache-first para navegación y assets
self.addEventListener('fetch', (event) => {
  // Solo interceptar peticiones GET al mismo origen
  if (event.request.method !== 'GET') return
  if (!event.request.url.startsWith(self.location.origin)) return

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached

      // No está en cache — ir a la red y cachear para la próxima vez
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response
        }
        const cloned = response.clone()
        caches.open(CACHE_VERSION).then((cache) => {
          cache.put(event.request, cloned)
        })
        return response
      })
    })
  )
})
