// === src/context/appReducer.js ===
// ACTUALIZADO — toast state incluye actionLabel y onAction

export const ACTIONS = {
  SET_SCREEN:        'SET_SCREEN',
  SET_REMINDERS:     'SET_REMINDERS',
  ADD_REMINDER:      'ADD_REMINDER',
  UPDATE_REMINDER:   'UPDATE_REMINDER',
  REMOVE_REMINDER:   'REMOVE_REMINDER',
  TOGGLE_REMINDER:   'TOGGLE_REMINDER',
  SET_SETTINGS:      'SET_SETTINGS',
  UPDATE_SETTING:    'UPDATE_SETTING',
  SET_LOADING:       'SET_LOADING',
  SHOW_TOAST:        'SHOW_TOAST',
  HIDE_TOAST:        'HIDE_TOAST',
  OPEN_FORM:         'OPEN_FORM',
  CLOSE_FORM:        'CLOSE_FORM',
  SET_SELECTED_DATE: 'SET_SELECTED_DATE',
}

export const initialState = {
  screen: 'home',
  reminders: [],
  settings: {
    theme:                 'system',
    notificationsEnabled:  false,
    defaultAdvanceMinutes: 15,
    haptics:               true,
    onboarded:             false,
  },
  loading: true,
  // toast: null o { message, type, actionLabel?, onAction? }
  toast: null,
  form:  { open: false, reminder: null },
  selectedDate: null,
}

export function appReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_SCREEN:
      return { ...state, screen: action.payload }

    case ACTIONS.SET_REMINDERS:
      return { ...state, reminders: action.payload, loading: false }

    case ACTIONS.ADD_REMINDER:
      return { ...state, reminders: [action.payload, ...state.reminders] }

    case ACTIONS.UPDATE_REMINDER:
      return {
        ...state,
        reminders: state.reminders.map(r =>
          r.id === action.payload.id ? action.payload : r
        ),
      }

    case ACTIONS.REMOVE_REMINDER:
      return { ...state, reminders: state.reminders.filter(r => r.id !== action.payload) }

    case ACTIONS.TOGGLE_REMINDER:
      return {
        ...state,
        reminders: state.reminders.map(r =>
          r.id === action.payload ? { ...r, completed: !r.completed } : r
        ),
      }

    case ACTIONS.SET_SETTINGS:
      return { ...state, settings: action.payload }

    case ACTIONS.UPDATE_SETTING:
      return { ...state, settings: { ...state.settings, [action.payload.key]: action.payload.value } }

    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload }

    case ACTIONS.SHOW_TOAST:
      // Guardamos onAction como función en el estado
      // (no serializable, pero no lo necesitamos serializar — solo vive en memoria)
      return { ...state, toast: action.payload }

    case ACTIONS.HIDE_TOAST:
      return { ...state, toast: null }

    case ACTIONS.OPEN_FORM:
      return { ...state, form: { open: true, reminder: action.payload ?? null } }

    case ACTIONS.CLOSE_FORM:
      return { ...state, form: { open: false, reminder: null } }

    case ACTIONS.SET_SELECTED_DATE:
      return { ...state, selectedDate: action.payload }

    default:
      return state
  }
}
