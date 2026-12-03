// === src/main.jsx ===
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// Un solo root — el panel desktop vive dentro del árbol de App
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)

if (import.meta.env.PROD && 'serviceWorker' in navigator && !window.Capacitor?.isNativePlatform?.()) {
  navigator.serviceWorker.register('/sw.js').catch(error => {
    console.error('[Kairo] No se pudo activar el modo sin conexión:', error)
  })
}
