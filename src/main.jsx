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
