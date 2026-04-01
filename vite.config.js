// === vite.config.js ===
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/*
  Config de Vite para Kairo.
  Tailwind se procesa vía postcss.config.js (archivo hermano),
  que es la forma canónica con Tailwind v3 + Vite.
*/
export default defineConfig({
  plugins: [react()],

  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor':  ['react', 'react-dom'],
          'motion-vendor': ['framer-motion'],
          'idb-vendor':    ['idb'],
        },
      },
    },
  },

  server: {
    port: 5173,
    host: true,
  },

  resolve: {
    alias: {
      '@': '/src',
    },
  },
})
