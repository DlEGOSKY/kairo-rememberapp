// === src/components/ui/CategoryBadge.jsx ===

/*
  Badge de categoría de Kairo.
  Combina CategoryIcon + label en una pastilla compacta.
  
  Detecta el tema oscuro vía matchMedia para elegir
  los colores correctos sin necesitar el Context.
  (El Context no es necesario aquí — es un componente puro de UI)
*/

import CategoryIcon, {
  CATEGORY_COLORS,
  CATEGORY_BG_COLORS,
  CATEGORY_COLORS_DARK,
  CATEGORY_BG_COLORS_DARK,
} from './CategoryIcon'

export const CATEGORY_LABELS = {
  personal: 'Personal',
  estudios: 'Estudios',
  trabajo:  'Trabajo',
  salud:    'Salud',
  otro:     'Otro',
}

export default function CategoryBadge({ category = 'otro', className = '' }) {
  // Leer el tema actual del DOM (más fiable que un prop)
  const isDark = document.documentElement.classList.contains('dark')

  const color = isDark
    ? CATEGORY_COLORS_DARK[category]
    : CATEGORY_COLORS[category]

  const bg = isDark
    ? CATEGORY_BG_COLORS_DARK[category]
    : CATEGORY_BG_COLORS[category]

  const label = CATEGORY_LABELS[category] ?? 'Otro'

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${className}`}
      style={{ backgroundColor: bg, color }}
    >
      <CategoryIcon category={category} color={color} size={12} />
      {label}
    </span>
  )
}
