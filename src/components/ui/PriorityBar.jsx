// === src/components/ui/PriorityBar.jsx ===

/*
  Barra lateral de prioridad de Kairo.
  
  3px de ancho, altura completa de la fila.
  El color viene de los design tokens de Kairo:
  alta → rojo, media → ámbar, baja → azul.
  
  Es un componente de un solo div — simple a propósito.
  Su valor está en centralizar la semántica de color
  para que no se repita en cada ReminderItem.
*/

export const PRIORITY_COLORS = {
  alta:  'var(--kairo-alta)',
  media: 'var(--kairo-media)',
  baja:  'var(--kairo-baja)',
}

export const PRIORITY_LABELS = {
  alta:  'Alta',
  media: 'Media',
  baja:  'Baja',
}

export default function PriorityBar({ priority = 'media' }) {
  const color = PRIORITY_COLORS[priority] ?? PRIORITY_COLORS.media

  return (
    <div
      className="w-[3px] rounded-full flex-shrink-0 self-stretch"
      style={{ backgroundColor: color, minHeight: '44px' }}
      aria-label={`Prioridad ${PRIORITY_LABELS[priority]}`}
      role="img"
    />
  )
}
