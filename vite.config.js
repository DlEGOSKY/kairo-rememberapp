// === vite.config.js ===
import { defineConfig } from 'vite'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import react from '@vitejs/plugin-react'

/*
  Config de Vite para Kairo.
  Tailwind se procesa vía postcss.config.js (archivo hermano),
  que es la forma canónica con Tailwind v3 + Vite.
*/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'kairo-offline',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        const worker = readFileSync(new URL('./sw.js', import.meta.url), 'utf8')
        const publicFiles = ['favicon.svg', 'manifest.webmanifest', ...readdirSync(
          new URL('./icons/', import.meta.url)
        ).sort().map(name => `icons/${name}`)]
        const hash = createHash('sha256').update(worker)
        for (const [name, output] of Object.entries(bundle)) {
          hash.update(name).update(output.type === 'chunk' ? output.code : output.source)
        }
        for (const file of publicFiles) {
          const source = readFileSync(new URL(`./${file}`, import.meta.url))
          hash.update(file).update(source)
          this.emitFile({ type: 'asset', fileName: file, source })
        }
        const cache = `kairo-${hash.digest('hex').slice(0, 16)}`
        const files = ['/index.html', ...Object.keys(bundle)
          .filter(name => name !== 'index.html')
          .map(name => `/${name}`)]
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: `const CACHE = ${JSON.stringify(cache)};\nconst FILES = ${JSON.stringify(files)};\n${worker}`,
        })
      },
    },
  ],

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
