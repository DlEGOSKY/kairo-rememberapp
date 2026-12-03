import { useApp } from '../context/AppContext'
// === src/screens/SettingsScreen.jsx ===
// ACTUALIZADO — layout responsive: 1 columna en móvil, 2 columnas en desktop via CSS

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useSettings }      from '../hooks/useSettings'
import { useNotifications } from '../hooks/useNotifications'
import { useHaptics }       from '../hooks/useHaptics'

function SectionTitle({ children }) {
  return (
    <p className="px-5 pt-5 pb-2 text-[11px] font-bold uppercase tracking-widest text-kairo-muted dark:text-kairo-dark-muted">
      {children}
    </p>
  )
}

function SettingRow({ label, sublabel, children, first, last, stack = false }) {
  return (
    <div className={`
      px-5 py-4
      bg-kairo-surface dark:bg-kairo-dark-surface
      ${!last ? 'border-b border-kairo-border dark:border-kairo-dark-border' : ''}
      ${first ? 'rounded-t-2xl' : ''}
      ${last  ? 'rounded-b-2xl' : ''}
      ${stack ? 'flex flex-col gap-3' : 'flex items-center justify-between gap-3'}
    `}>
      <div className="flex flex-col gap-0.5 flex-shrink-0">
        <span className="text-sm font-semibold text-kairo-text dark:text-kairo-dark-text">{label}</span>
        {sublabel && <span className="text-xs text-kairo-muted dark:text-kairo-dark-muted leading-snug">{sublabel}</span>}
      </div>
      <div className={stack ? 'w-full' : 'flex-shrink-0'}>{children}</div>
    </div>
  )
}

function Toggle({ value, onChange }) {
  return (
    <motion.button
      type="button" onClick={() => onChange(!value)}
      className="w-11 h-6 rounded-full relative flex-shrink-0 focus-visible:outline-none transition-colors duration-200"
      style={{ backgroundColor: value ? 'var(--kairo-green)' : 'var(--kairo-border)' }}
      aria-checked={value} role="switch"
    >
      <motion.div
        className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
        animate={{ x: value ? 22 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 40 }}
      />
    </motion.button>
  )
}

function OptionSelector({ options, value, onChange, fullWidth = false }) {
  return (
    <div className={`flex gap-2 flex-wrap ${fullWidth ? 'w-full' : ''}`}>
      {options.map(opt => {
        const active = opt.value === value
        return (
          <motion.button
            key={opt.value} type="button"
            onClick={() => onChange(opt.value)}
            whileTap={{ scale: 0.93 }} transition={{ duration: 0.08 }}
            className={`py-2 rounded-xl text-xs font-semibold border transition-colors duration-150 focus-visible:outline-none flex-shrink-0 ${fullWidth ? 'flex-1' : 'px-3'}`}
            style={{
              backgroundColor: active ? 'color-mix(in srgb, var(--kairo-green) 14%, transparent)' : 'var(--kairo-elevated)',
              borderColor: active ? 'var(--kairo-green)' : 'var(--kairo-border)',
              color: active ? 'var(--kairo-green)' : 'var(--kairo-muted)',
            }}
          >
            {opt.label}
          </motion.button>
        )
      })}
    </div>
  )
}

const THEME_OPTIONS   = [{ value: 'light', label: 'Claro' }, { value: 'dark', label: 'Oscuro' }, { value: 'system', label: 'Sistema' }]
const ADVANCE_OPTIONS = [{ value: 10, label: '10 min' }, { value: 15, label: '15 min' }, { value: 30, label: '30 min' }, { value: 60, label: '1 hora' }]

export default function SettingsScreen() {
  const { settings, updateOne, resetAll } = useSettings()
  const { requestPermission, cancelPending, isNative } = useNotifications()
  const { showToast, setReminders } = useApp()
  const [restoring, setRestoring] = useState(false)
  const { tapLight }                      = useHaptics()

  async function handleRestore(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || restoring) return

    setRestoring(true)
    try {
      const backup = JSON.parse(await file.text())
      const { initDB } = await import('../data/db')
      const db = await initDB()
      const count = await db.restoreReminders(backup)
      setReminders(await db.getAllReminders())
      showToast(count === 1 ? 'Se restauró 1 recordatorio' : `Se restauraron ${count} recordatorios`)
    } catch (error) {
      console.error('[Settings] Error restaurando respaldo:', error)
      showToast('No se pudo restaurar el respaldo', 'error')
    } finally {
      setRestoring(false)
    }
  }

  async function handleTheme(v)   { tapLight(); await updateOne('theme', v) }
  async function handleAdvance(v) { tapLight(); await updateOne('defaultAdvanceMinutes', v) }
  async function handleHaptics(v) { await updateOne('haptics', v) }
  async function handleNotifications(v) {
    tapLight()
    if (v) { const ok = await requestPermission(); if (!ok) return }
    try {
      if (!v) await cancelPending()
      await updateOne('notificationsEnabled', v)
    } catch (error) {
      console.error('[Settings] Error cambiando avisos:', error)
      showToast('No se pudieron cambiar los avisos', 'error')
    }
  }

  return (
    <div className="flex flex-col h-full">
      <header className="px-5 pt-12 pb-4 flex-shrink-0 bg-kairo-bg dark:bg-kairo-dark-bg">
        <p className="text-[11px] font-bold text-kairo-muted dark:text-kairo-dark-muted uppercase tracking-widest mb-1">
          Preferencias
        </p>
        <h1 className="font-display text-[2.2rem] leading-[1.1] text-kairo-text dark:text-kairo-dark-text">
          Ajustes
        </h1>
      </header>

      <div className="h-px bg-kairo-border dark:bg-kairo-dark-border flex-shrink-0 mx-5" />

      <div className="flex-1 scroll-area pb-10">

        {/* ── Apariencia ─────────────── */}
        <SectionTitle>Apariencia</SectionTitle>
        <div className="mx-5 rounded-2xl overflow-hidden border border-kairo-border dark:border-kairo-dark-border">
          <SettingRow label="Tema" sublabel="Afecta toda la aplicación" first last stack>
            <OptionSelector options={THEME_OPTIONS} value={settings.theme} onChange={handleTheme} fullWidth />
          </SettingRow>
        </div>

        {/* ── Notificaciones ─────────── */}
        <SectionTitle>Notificaciones</SectionTitle>
        <div className="mx-5 rounded-2xl overflow-hidden border border-kairo-border dark:border-kairo-dark-border">
          <SettingRow label="Notificaciones" sublabel={
            isNative ? 'Avisos del dispositivo' : 'En web, los avisos requieren que Kairo siga abierto'
          } first>
            <Toggle value={settings.notificationsEnabled} onChange={handleNotifications} />
          </SettingRow>
          <SettingRow label="Aviso con anticipación" sublabel="Para recordatorios con hora" last stack>
            <OptionSelector options={ADVANCE_OPTIONS} value={settings.defaultAdvanceMinutes} onChange={handleAdvance} fullWidth />
          </SettingRow>
        </div>

        {/* ── Interacción ────────────── */}
        <SectionTitle>Interacción</SectionTitle>
        <div className="mx-5 rounded-2xl overflow-hidden border border-kairo-border dark:border-kairo-dark-border">
          <SettingRow label="Vibración" sublabel="Feedback táctil en acciones" first last>
            <Toggle value={settings.haptics} onChange={handleHaptics} />
          </SettingRow>
        </div>

        {/* ── Datos ──────────────────── */}
        <SectionTitle>Datos</SectionTitle>
        <div className="mx-5 rounded-2xl overflow-hidden border border-kairo-border dark:border-kairo-dark-border">
          <SettingRow label="Exportar recordatorios" sublabel="Descarga un archivo JSON con todos tus datos" first>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold border focus-visible:outline-none transition-colors duration-150"
              style={{ borderColor: 'var(--kairo-border)', color: 'var(--kairo-muted)', backgroundColor: 'var(--kairo-elevated)' }}
              onClick={async () => {
                try {
                  const { initDB } = await import('../data/db')
                  const { getAllReminders } = await initDB()
                  const all  = await getAllReminders()
                  const json = JSON.stringify(all, null, 2)
                  const blob = new Blob([json], { type: 'application/json' })
                  const url  = URL.createObjectURL(blob)
                  const a    = document.createElement('a')
                  a.href = url; a.download = `kairo-backup-${new Date().toISOString().slice(0,10)}.json`
                  a.click(); URL.revokeObjectURL(url)
                } catch (e) { console.error(e) }
              }}
            >
              Exportar
            </motion.button>
          </SettingRow>
          <SettingRow label="Restaurar recordatorios" sublabel="Agrega los recordatorios del archivo y conserva los actuales. Los avisos se configuran al editar." stack>
            <input
              type="file"
              accept=".json,application/json"
              aria-label="Seleccionar respaldo de Kairo"
              disabled={restoring}
              onChange={handleRestore}
              className="max-w-full text-xs"
            />
          </SettingRow>
          <SettingRow label="Restablecer ajustes" sublabel="Vuelve a los valores por defecto" last>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={resetAll}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold border focus-visible:outline-none transition-colors duration-150"
              style={{ borderColor: 'color-mix(in srgb, var(--kairo-alta) 40%, transparent)', color: 'var(--kairo-alta)', backgroundColor: 'color-mix(in srgb, var(--kairo-alta) 8%, transparent)' }}
            >
              Restablecer
            </motion.button>
          </SettingRow>
        </div>

        {/* ── Acerca de ──────────────── */}
        <SectionTitle>Acerca de</SectionTitle>
        <div className="mx-5 rounded-2xl overflow-hidden border border-kairo-border dark:border-kairo-dark-border">
          <SettingRow label="Versión" first>
            <span className="text-xs font-mono text-kairo-muted dark:text-kairo-dark-muted">1.0.0</span>
          </SettingRow>
          <SettingRow label="Almacenamiento" sublabel="Datos guardados localmente en tu dispositivo">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="2" width="12" height="12" rx="2" stroke="var(--kairo-muted)" strokeWidth="1.3"/>
              <path d="M2 6h12" stroke="var(--kairo-muted)" strokeWidth="1.3"/>
              <circle cx="5" cy="9.5" r="0.8" fill="var(--kairo-muted)"/>
            </svg>
          </SettingRow>
          <SettingRow label="Sin conexión requerida" sublabel="Kairo funciona 100% offline">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8l4 4 6-7" stroke="var(--kairo-green)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </SettingRow>
          <SettingRow label="Sin anuncios" sublabel="Nunca. Ni ahora ni en el futuro.">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8l4 4 6-7" stroke="var(--kairo-green)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </SettingRow>
          <SettingRow label="Kairo" sublabel="El momento preciso." last>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="6.5" stroke="var(--kairo-green)" strokeWidth="1.4"/>
              <path d="M9 5.5V9l2.5 1.5" stroke="var(--kairo-green)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </SettingRow>
        </div>

      </div>
    </div>
  )
}
