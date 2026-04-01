// === src/context/AppContext.jsx ===
// ACTUALIZADO — showToast soporta { message, type, actionLabel, onAction }

import { createContext, useContext, useReducer, useCallback, useRef } from 'react'
import { appReducer, initialState, ACTIONS } from './appReducer'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)
  // Referencia al timeout del auto-dismiss para poder cancelarlo
  const toastTimerRef = useRef(null)

  const setScreen      = useCallback((s)  => dispatch({ type: ACTIONS.SET_SCREEN,    payload: s }), [])
  const setReminders   = useCallback((r)  => dispatch({ type: ACTIONS.SET_REMINDERS, payload: r }), [])
  const addReminder    = useCallback((r)  => dispatch({ type: ACTIONS.ADD_REMINDER,  payload: r }), [])
  const updateReminder = useCallback((r)  => dispatch({ type: ACTIONS.UPDATE_REMINDER, payload: r }), [])
  const removeReminder = useCallback((id) => dispatch({ type: ACTIONS.REMOVE_REMINDER, payload: id }), [])
  const toggleReminder = useCallback((id) => dispatch({ type: ACTIONS.TOGGLE_REMINDER, payload: id }), [])
  const setSettings    = useCallback((s)  => dispatch({ type: ACTIONS.SET_SETTINGS,  payload: s }), [])
  const updateSetting  = useCallback((k, v) => dispatch({ type: ACTIONS.UPDATE_SETTING, payload: { key: k, value: v } }), [])
  const setLoading     = useCallback((l)  => dispatch({ type: ACTIONS.SET_LOADING,   payload: l }), [])
  const openForm       = useCallback((r = null) => dispatch({ type: ACTIONS.OPEN_FORM, payload: r }), [])
  const closeForm      = useCallback(() => dispatch({ type: ACTIONS.CLOSE_FORM }), [])
  const setSelectedDate = useCallback((d) => dispatch({ type: ACTIONS.SET_SELECTED_DATE, payload: d }), [])

  const hideToast = useCallback(() => {
    dispatch({ type: ACTIONS.HIDE_TOAST })
  }, [])

  /*
    showToast mejorado:
    - Cancela el timer anterior antes de crear uno nuevo
      (evita que un toast previo cierre el toast actual)
    - Acepta onAction y actionLabel para el botón "Deshacer"
  */
  const showToast = useCallback((message, type = 'success', {
    duration = 3200,
    actionLabel = null,
    onAction = null,
  } = {}) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)

    dispatch({
      type: ACTIONS.SHOW_TOAST,
      payload: { message, type, actionLabel, onAction },
    })

    toastTimerRef.current = setTimeout(() => {
      dispatch({ type: ACTIONS.HIDE_TOAST })
    }, duration)
  }, [])

  const value = {
    ...state,
    setScreen, setReminders, addReminder, updateReminder,
    removeReminder, toggleReminder, setSettings, updateSetting,
    setLoading, showToast, hideToast, openForm, closeForm,
    setSelectedDate, dispatch,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp debe usarse dentro de <AppProvider>')
  return ctx
}
