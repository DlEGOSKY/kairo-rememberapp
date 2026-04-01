// === src/components/ui/SkeletonLoader.jsx ===
// ACTUALIZADO — estructura fiel a HomeScreen real

/*
  Skeleton de carga que imita exactamente la estructura visual
  de HomeScreen: header con saludo + título + fecha,
  separador, sección HOY con 2 items, sección MAÑANA con 1 item.
  
  Usa CSS animation shimmer pura — sin Framer Motion para que
  funcione antes de que React termine de hidratarse.
*/

function Shimmer({ className = '', style = {} }) {
  return (
    <div
      className={`rounded-lg ${className}`}
      style={{
        background: `linear-gradient(
          90deg,
          var(--kairo-elevated) 25%,
          var(--kairo-border)   50%,
          var(--kairo-elevated) 75%
        )`,
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.6s infinite linear',
        ...style,
      }}
    />
  )
}

function SkeletonItem({ wide = false }) {
  return (
    <div className="flex items-stretch border-b border-kairo-border dark:border-kairo-dark-border">
      {/* Barra de prioridad */}
      <div className="w-1 flex-shrink-0 self-stretch"
        style={{ backgroundColor: 'var(--kairo-border)', minHeight: '60px' }} />

      {/* Contenido */}
      <div className="flex-1 flex flex-col gap-2 py-4 pl-4 pr-3">
        {/* Hora */}
        <Shimmer style={{ width: '36px', height: '12px' }} />
        {/* Título */}
        <Shimmer style={{ width: wide ? '70%' : '55%', height: '16px' }} />
        {/* Badge */}
        <Shimmer style={{ width: '64px', height: '20px', borderRadius: '6px' }} />
      </div>

      {/* Checkbox */}
      <div className="flex items-center px-4">
        <div
          className="w-6 h-6 rounded-full"
          style={{ border: '1.5px solid var(--kairo-border)' }}
        />
      </div>
    </div>
  )
}

export default function SkeletonLoader() {
  return (
    <div className="flex flex-col h-full bg-kairo-bg dark:bg-kairo-dark-bg">

      {/* Header — saludo + nombre + fecha */}
      <div className="px-5 pt-12 pb-4">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-2">
            {/* Saludo */}
            <Shimmer style={{ width: '88px', height: '11px' }} />
            {/* Nombre app */}
            <Shimmer style={{ width: '80px', height: '36px', borderRadius: '8px' }} />
            {/* Fecha */}
            <Shimmer style={{ width: '160px', height: '13px' }} />
          </div>
          {/* Pill + lupa */}
          <div className="flex gap-2 mt-2">
            <Shimmer style={{ width: '72px', height: '28px', borderRadius: '999px' }} />
            <Shimmer style={{ width: '36px', height: '36px', borderRadius: '999px' }} />
          </div>
        </div>
      </div>

      {/* Separador */}
      <div className="h-px mx-5" style={{ backgroundColor: 'var(--kairo-border)' }} />

      {/* Sección HOY */}
      <div className="px-5 pt-5 pb-3 flex items-baseline gap-2.5">
        <div className="w-1 h-6 rounded-full" style={{ backgroundColor: 'var(--kairo-border)' }} />
        <Shimmer style={{ width: '40px', height: '26px', borderRadius: '6px' }} />
        <Shimmer style={{ width: '20px', height: '20px', borderRadius: '999px' }} />
      </div>
      <SkeletonItem wide />
      <SkeletonItem />

      {/* Sección MAÑANA */}
      <div className="px-5 pt-5 pb-3 flex items-baseline gap-2.5">
        <Shimmer style={{ width: '68px', height: '26px', borderRadius: '6px' }} />
        <Shimmer style={{ width: '20px', height: '20px', borderRadius: '999px' }} />
      </div>
      <SkeletonItem wide />

    </div>
  )
}
