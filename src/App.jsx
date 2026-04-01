// === src/App.jsx ===
// ACTUALIZADO — phone-shell y desktop-panel como hijos del mismo root

import { useEffect, useRef, lazy, Suspense } from 'react'
import { AnimatePresence } from 'framer-motion'
import { AppProvider, useApp } from './context/AppContext'

import HomeScreen from './screens/HomeScreen'
const CalendarScreen = lazy(() => import('./screens/CalendarScreen'))
const SettingsScreen  = lazy(() => import('./screens/SettingsScreen'))

import BottomNav      from './components/layout/BottomNav'
import PageTransition from './components/layout/PageTransition'
import StatusBar      from './components/layout/StatusBar'
import DesktopPanel   from './components/layout/DesktopPanel'
import Toast          from './components/ui/Toast'
import SkeletonLoader from './components/ui/SkeletonLoader'

import { initDB }       from './data/db'
import { loadSettings } from './data/storage'
import { seedIfEmpty }  from './data/seed'

function AppShell() {
  const {
    screen, settings, loading,
    setReminders, setSettings, setLoading,
    toast, hideToast,
  } = useApp()

  const initialized  = useRef(false)
  const prevScreenRef = useRef(screen)

  // Actualizar prevScreen después de cada cambio
  useEffect(() => {
    prevScreenRef.current = screen
  }, [screen])

  const isDark = settings.theme === 'dark'
    || (settings.theme === 'system'
      && window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    async function init() {
      try {
        const saved = await loadSettings()
        if (saved) setSettings(saved)
        const { getAllReminders } = await initDB()
        let reminders = await getAllReminders()
        if (reminders.length === 0) reminders = await seedIfEmpty()
        setReminders(reminders)
      } catch (e) {
        console.error('[Kairo] init error:', e)
        setLoading(false)
      } finally {
        hideSplash()
      }
    }
    init()
  }, [setReminders, setSettings, setLoading])

  useEffect(() => {
    const html = document.documentElement
    const apply = (theme) => {
      if (theme === 'dark') html.classList.add('dark')
      else if (theme === 'light') html.classList.remove('dark')
      else html.classList.toggle('dark', window.matchMedia('(prefers-color-scheme: dark)').matches)
    }
    apply(settings.theme)
    if (settings.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      const h = e => html.classList.toggle('dark', e.matches)
      mq.addEventListener('change', h)
      return () => mq.removeEventListener('change', h)
    }
  }, [settings.theme])

  const screens = {
    home:     <HomeScreen key="home" />,
    calendar: <CalendarScreen key="calendar" />,
    settings: <SettingsScreen key="settings" />,
  }

  const phoneContent = loading ? (
    <div className="flex flex-col h-full bg-kairo-bg dark:bg-kairo-dark-bg">
      <SkeletonLoader />
    </div>
  ) : (
    <div className="flex flex-col h-full bg-kairo-bg dark:bg-kairo-dark-bg overflow-hidden">
      <StatusBar isDark={isDark} />
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          <Suspense fallback={<SkeletonLoader />}>
            <PageTransition screenKey={screen} prevScreen={prevScreenRef.current}>
              {screens[screen]}
            </PageTransition>
          </Suspense>
        </AnimatePresence>
      </main>
      <BottomNav />
      <AnimatePresence>
        {toast && (
          <Toast
            key={toast.message + (toast.type || '')}
            message={toast.message}
            type={toast.type}
            actionLabel={toast.actionLabel ?? null}
            onAction={toast.onAction ? () => { toast.onAction(); hideToast() } : null}
          />
        )}
      </AnimatePresence>
    </div>
  )

  return (
    <>
      {/*
        #phone-shell — la carcasa del teléfono.
        En móvil: pantalla completa.
        En desktop: columna izquierda de 380px definida por CSS.
      */}
      <div id="phone-shell">
        {phoneContent}
      </div>

      {/*
        #desktop-panel — panel informativo derecho.
        El CSS lo oculta en móvil/tablet y lo muestra en desktop ≥1100px.
        Al vivir en el mismo árbol React, hereda el contexto del tema
        y nunca tiene problemas de ancho indefinido.
      */}
      <div id="desktop-panel">
        <DesktopPanel />
      </div>
    </>
  )
}

async function hideSplash() {
  try {
    if (window.Capacitor?.isNativePlatform?.()) {
      const { SplashScreen } = await import('@capacitor/splash-screen')
      await SplashScreen.hide({ fadeOutDuration: 300 })
    }
  } catch {}
}

export default function App() {
  return <AppProvider><AppShell /></AppProvider>
}
