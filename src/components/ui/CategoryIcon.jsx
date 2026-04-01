// === src/components/ui/CategoryIcon.jsx ===

/*
  Íconos SVG propios de Kairo para cada categoría.
  
  Cada ícono es minimalista: trazo limpio, stroke sin fill,
  diseñados en una cuadrícula de 20x20px.
  
  El color lo pasa el componente padre (CategoryBadge)
  vía la prop `color` para que el mismo SVG funcione
  en badges, selectores y listas.
*/

const icons = {
  personal: ({ color, size }) => (
    <svg
      width={size} height={size}
      viewBox="0 0 20 20" fill="none"
      aria-hidden="true"
    >
      {/* Silueta de persona: cabeza + hombros */}
      <circle cx="10" cy="7" r="3" stroke={color} strokeWidth="1.5" />
      <path
        d="M4 18c0-3.314 2.686-6 6-6s6 2.686 6 6"
        stroke={color} strokeWidth="1.5" strokeLinecap="round"
      />
    </svg>
  ),

  estudios: ({ color, size }) => (
    <svg
      width={size} height={size}
      viewBox="0 0 20 20" fill="none"
      aria-hidden="true"
    >
      {/* Libro abierto */}
      <path
        d="M10 5C10 5 7 4 4 4.5V16c3-.5 6 .5 6 .5V5z"
        stroke={color} strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10 5c0 0 3-1 6-.5V16c-3-.5-6 .5-6 .5V5z"
        stroke={color} strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10 5v11.5"
        stroke={color} strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),

  trabajo: ({ color, size }) => (
    <svg
      width={size} height={size}
      viewBox="0 0 20 20" fill="none"
      aria-hidden="true"
    >
      {/* Maletín */}
      <rect
        x="3" y="8" width="14" height="9" rx="1.5"
        stroke={color} strokeWidth="1.5"
      />
      <path
        d="M7 8V6.5C7 5.67 7.67 5 8.5 5h3c.83 0 1.5.67 1.5 1.5V8"
        stroke={color} strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round"
      />
      <path
        d="M3 12h14"
        stroke={color} strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),

  salud: ({ color, size }) => (
    <svg
      width={size} height={size}
      viewBox="0 0 20 20" fill="none"
      aria-hidden="true"
    >
      {/* Cruz médica dentro de un rectángulo redondeado */}
      <rect
        x="3" y="3" width="14" height="14" rx="3"
        stroke={color} strokeWidth="1.5"
      />
      <path
        d="M10 7v6M7 10h6"
        stroke={color} strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  ),

  otro: ({ color, size }) => (
    <svg
      width={size} height={size}
      viewBox="0 0 20 20" fill="none"
      aria-hidden="true"
    >
      {/* Punto central con tres ondas concéntricas */}
      <circle cx="10" cy="10" r="2" fill={color} />
      <circle cx="10" cy="10" r="5"
        stroke={color} strokeWidth="1.4" strokeOpacity="0.5"
      />
      <circle cx="10" cy="10" r="8"
        stroke={color} strokeWidth="1.2" strokeOpacity="0.2"
      />
    </svg>
  ),
}

// Colores por categoría en tema claro
// El componente padre puede sobreescribir con la prop `color`
export const CATEGORY_COLORS = {
  personal: '#8B6FE8', // violeta suave
  estudios: '#2D9E6B', // verde Kairo
  trabajo:  '#4A9EDB', // azul tranquilo
  salud:    '#E05252', // rojo suave
  otro:     '#8C8880', // neutro
}

// Colores de fondo para badges
export const CATEGORY_BG_COLORS = {
  personal: '#F0ECFD',
  estudios: '#EBF7F2',
  trabajo:  '#EBF3FC',
  salud:    '#FDEEED',
  otro:     '#F3F2EE',
}

// Colores en tema oscuro
export const CATEGORY_COLORS_DARK = {
  personal: '#A892F0',
  estudios: '#3DBF82',
  trabajo:  '#6BB3E8',
  salud:    '#E87070',
  otro:     '#9E9C96',
}

export const CATEGORY_BG_COLORS_DARK = {
  personal: '#1E1830',
  estudios: '#1A2E24',
  trabajo:  '#1A2535',
  salud:    '#2E1A1A',
  otro:     '#242420',
}

export default function CategoryIcon({
  category = 'otro',
  color,
  size = 16,
}) {
  const Icon = icons[category] ?? icons.otro
  const iconColor = color ?? CATEGORY_COLORS[category]

  return <Icon color={iconColor} size={size} />
}
