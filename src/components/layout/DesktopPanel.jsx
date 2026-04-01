// === src/components/layout/DesktopPanel.jsx ===
// ACTUALIZADO — panel de productividad real, no descripción de la app

/*
  En desktop, el panel derecho muestra información útil al usuario,
  no marketing sobre la app que ya está usando.

  Contenido:
  - Estadísticas del día: completados hoy, pendientes, atrasados
  - Próximos recordatorios (los 5 más cercanos con hora)
  - Acceso rápido a crear recordatorio
  - Hora en tiempo real
*/

import { useState, useEffect } from 'react'
import { useApp }       from '../../context/AppContext'
import { useReminders } from '../../hooks/useReminders'
import { CATEGORY_COLORS } from '../ui/CategoryIcon'

function toLocalDateString(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function LiveClock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const h = String(time.getHours()).padStart(2, '0')
  const m = String(time.getMinutes()).padStart(2, '0')
  const s = String(time.getSeconds()).padStart(2, '0')

  return (
    <div style={{ fontFamily: '"JetBrains Mono", monospace' }}>
      <span style={{ fontSize: '48px', fontWeight: 500, color: '#F0EEE8', letterSpacing: '-2px', lineHeight: 1 }}>
        {h}:{m}
      </span>
      <span style={{ fontSize: '24px', fontWeight: 400, color: '#706E68', letterSpacing: '-1px', marginLeft: '4px' }}>
        :{s}
      </span>
    </div>
  )
}

function StatCard({ value, label, color = '#3DBF82' }) {
  return (
    <div style={{
      flex: 1,
      backgroundColor: '#1A1A16',
      borderRadius: '16px',
      padding: '16px',
      border: '1px solid #2E2E28',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    }}>
      <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '28px', fontWeight: 500, color, lineHeight: 1 }}>
        {value}
      </span>
      <span style={{ fontSize: '12px', color: '#5E5C56', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {label}
      </span>
    </div>
  )
}

function UpcomingItem({ reminder }) {
  const color = CATEGORY_COLORS[reminder.category] ?? '#8C8880'
  const [y, mo, d] = reminder.date.split('-').map(Number)
  const date = new Date(y, mo - 1, d)
  const today = new Date()
  today.setHours(0,0,0,0)
  const diff = Math.round((date - today) / 86400000)
  const dayLabel = diff === 0 ? 'Hoy' : diff === 1 ? 'Mañana' : `En ${diff} días`

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '10px 0',
      borderBottom: '1px solid #1E1E1A',
    }}>
      {/* Dot de categoría */}
      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: color, flexShrink: 0 }} />

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#E8E6DF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {reminder.title}
        </div>
        <div style={{ fontSize: '11px', color: '#5E5C56', marginTop: '2px' }}>
          {dayLabel}
        </div>
      </div>

      {/* Hora */}
      {reminder.time && (
        <span style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '12px', fontWeight: 500,
          color: '#3DBF82', flexShrink: 0,
        }}>
          {reminder.time}
        </span>
      )}
    </div>
  )
}

export default function DesktopPanel() {
  const { openForm } = useApp()
  const { reminders, getSections } = useReminders()

  const today    = toLocalDateString()
  const sections = getSections()

  // Stats
  const completedToday = reminders.filter(r => r.completed && r.date === today).length
  const pendingToday   = sections.today.length
  const overdueCount   = sections.overdue?.length ?? 0

  // Próximos con hora — máximo 6
  const upcoming = [
    ...sections.overdue ?? [],
    ...sections.today,
    ...sections.tomorrow,
    ...sections.upcoming,
  ]
    .filter(r => r.time)
    .slice(0, 6)

  // Próximos sin hora si no hay suficientes con hora
  const upcomingAll = upcoming.length >= 3
    ? upcoming
    : [
        ...sections.overdue ?? [],
        ...sections.today,
        ...sections.tomorrow,
        ...sections.upcoming,
      ].slice(0, 6)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '380px', width: '100%' }}>

      {/* Reloj en vivo */}
      <div>
        <LiveClock />
        <div style={{ fontSize: '13px', color: '#706E68', marginTop: '6px' }}>
          {(() => {
            const now = new Date()
            const weekday = now.toLocaleDateString('es', { weekday: 'long' })
            const day     = now.getDate()
            const month   = now.toLocaleDateString('es', { month: 'long' })
            const w = weekday.charAt(0).toUpperCase() + weekday.slice(1).toLowerCase()
            return `${w}, ${day} de ${month.toLowerCase()}`
          })()}
        </div>
      </div>

      {/* Separador */}
      <div style={{ height: '1px', backgroundColor: '#1E1E1A' }} />

      {/* Stats del día */}
      <div>
        <div style={{ fontSize: '11px', fontWeight: 700, color: '#4A4A44', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>
          Hoy
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <StatCard value={pendingToday}   label="Pendientes"  color="#3DBF82" />
          <StatCard value={completedToday} label="Completados" color="#706E68" />
          {overdueCount > 0 && (
            <StatCard value={overdueCount} label="Atrasados"   color="#E05252" />
          )}
        </div>
      </div>

      {/* Próximos recordatorios */}
      {upcomingAll.length > 0 && (
        <div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#4A4A44', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '4px' }}>
            Próximos
          </div>
          <div>
            {upcomingAll.map(r => <UpcomingItem key={r.id} reminder={r} />)}
          </div>
        </div>
      )}

      {/* Sin nada próximo */}
      {upcomingAll.length === 0 && (
        <div style={{
          padding: '20px 24px', borderRadius: '16px',
          backgroundColor: '#1A1A16', border: '1px dashed #252521',
          display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '10px', flexShrink: 0,
            backgroundColor: '#1E1E1A',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8l4 4 6-7" stroke="#3DBF82" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div style={{ fontSize: '13px', color: '#5E5C56', lineHeight: '1.5' }}>
            Sin pendientes próximos.<br/>
            <span style={{ color: '#3DBF82', fontWeight: 600 }}>Todo en orden.</span>
          </div>
        </div>
      )}

      {/* Separador */}
      <div style={{ height: '1px', backgroundColor: '#1E1E1A' }} />

      {/* Acceso rápido */}
      <div>
        <div style={{ fontSize: '11px', fontWeight: 700, color: '#4A4A44', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '12px' }}>
          Acceso rápido
        </div>
        <button
          onClick={() => openForm(null)}
          style={{
            width: '100%', padding: '12px 16px',
            backgroundColor: '#2D9E6B', color: 'white',
            border: 'none', borderRadius: '14px',
            fontSize: '14px', fontWeight: 600,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            fontFamily: '"DM Sans", sans-serif',
            transition: 'opacity 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 2v12M2 8h12" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Nuevo recordatorio
        </button>
      </div>

      {/* Marca */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '4px' }}>
        <div style={{
          width: '28px', height: '28px', borderRadius: '8px',
          backgroundColor: '#2D9E6B',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="5" stroke="white" strokeWidth="1.4"/>
            <path d="M7 4.5V7l2 1.2" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: '"DM Serif Display", Georgia, serif', fontSize: '16px', color: '#F0EEE8', lineHeight: 1 }}>
            Kairo
          </div>
          <div style={{ fontSize: '11px', color: '#4A4A44', marginTop: '1px' }}>
            El momento preciso.
          </div>
        </div>
      </div>

    </div>
  )
}
