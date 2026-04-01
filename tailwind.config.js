// === tailwind.config.js ===
/** @type {import('tailwindcss').Config} */
export default {
  // Activa el modo oscuro por clase en <html> — lo controlamos nosotros, no el SO
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        kairo: {
          // --- Tema claro ---
          bg:        '#F7F6F2', // blanco crema, fondo base
          surface:   '#FFFFFF', // superficies puras
          elevated:  '#F0EEE8', // cards, sheets, inputs
          border:    '#E5E2D8', // separadores y bordes
          text:      '#1A1916', // casi negro calido, max legibilidad
          muted:     '#8C8880', // textos secundarios, labels, placeholders

          // Acento principal — verde Kairo
          green:     '#2D9E6B',
          greenSoft: '#EBF7F2', // fondo suave para badges verdes

          // Prioridades — semántica visual clara
          alta:      '#E05252', // rojo suave, no agresivo
          media:     '#E8A735', // ámbar cálido
          baja:      '#4A9EDB', // azul tranquilo

          // --- Tema oscuro (con prefijo dark:) ---
          'dark-bg':        '#0F0F0D',
          'dark-surface':   '#1A1A16',
          'dark-elevated':  '#242420',
          'dark-border':    '#2E2E28',
          'dark-text':      '#F0EEE8',
          'dark-muted':     '#706E68',
          'dark-green':     '#3DBF82',
          'dark-greenSoft': '#1A2E24',
        },
      },

      fontFamily: {
        // Tipografía de Kairo — cargada vía CDN en index.html
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans:    ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },

      borderRadius: {
        // Consistencia en bordes redondeados
        'sheet': '1.5rem', // bottom sheets
      },

      transitionTimingFunction: {
        // Spring-like para Framer Motion overrides en CSS puro
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },

      keyframes: {
        // Shimmer para SkeletonLoader
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        // Fade + slide suave para Toast
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(12px) scale(0.97)' },
          to:   { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'toast-out': {
          from: { opacity: '1', transform: 'translateY(0) scale(1)' },
          to:   { opacity: '0', transform: 'translateY(8px) scale(0.97)' },
        },
      },
      animation: {
        shimmer:    'shimmer 1.6s infinite linear',
        'toast-in': 'toast-in 0.22s ease-out forwards',
        'toast-out':'toast-out 0.18s ease-in forwards',
      },
    },
  },
  plugins: [],
}
