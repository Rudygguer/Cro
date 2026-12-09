// Cuenta y sincronización con la nube (Supabase).
// La dirección y la clave publicable están hechas para ir en una página pública:
// la base de datos solo deja a cada persona ver y cambiar sus propios patrones.
import { useSyncExternalStore } from 'react'
import { createClient } from '@supabase/supabase-js'
import { localSnapshot, applyRemote, onLocalChange } from './store.js'
import { plan } from './syncPlan.js'

const SUPABASE_URL = 'https://pueazivfmzlfmhyqfkij.supabase.co'
const SUPABASE_KEY = 'sb_publishable_191dRgcYLSus3Wn800dBUw_BmP8lZZP'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { flowType: 'implicit', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
})

// ---------- Estado de la cuenta ----------

let state = { ready: false, user: null, status: 'idle', lastSync: null, error: null }
const listeners = new Set()
const set = (change) => {
  state = { ...state, ...change }
  for (const l of listeners) l()
}
const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const useCloud = () => useSyncExternalStore(subscribe, () => state)

supabase.auth.onAuthStateChange((_event, session) => {
  const user = session?.user ?? null
  const changed = user?.id !== state.user?.id
  set({ ready: true, user })
  if (user && changed) scheduleSync(0)
})

/** Envía el enlace para entrar al correo indicado. */
export async function sendLoginLink(email) {
  const redirect = window.location.origin + window.location.pathname
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } })
  if (error) throw new Error(translate(error.message))
}

export async function signOut() {
  await supabase.auth.signOut()
  set({ status: 'idle', lastSync: null, error: null })
}

function translate(msg) {
  if (/rate limit|too many|seconds/i.test(msg)) return 'Pediste demasiados enlaces seguidos. Espera unos minutos y vuelve a intentarlo.'
  if (/invalid.*email|email.*invalid/i.test(msg)) return 'Ese correo no parece válido.'
  if (/not authorized|not allowed/i.test(msg)) return 'Este correo no está autorizado para recibir enlaces.'
  if (/fetch|network/i.test(msg)) return 'No hay conexión a internet.'
  return msg
}

// ---------- Sincronización ----------
// Gana el cambio más reciente (según updatedAt) de cada patrón.

let timer = null
let running = false
let again = false

function scheduleSync(delay = 1500) {
  if (!state.user) return
  clearTimeout(timer)
  timer = setTimeout(sync, delay)
}

export async function sync() {
  if (!state.user) return
  if (running) {
    again = true
    return
  }
  running = true
  set({ status: 'syncing', error: null })
  try {
    const { data: rows, error } = await supabase.from('patterns').select('id, data, updated_at, deleted')
    if (error) throw error
    const { upserts, removals, toPush, pushedDeletes } = plan(localSnapshot(), rows)
    if (toPush.length) {
      const { error: upErr } = await supabase.from('patterns').upsert(toPush)
      if (upErr) throw upErr
    }
    applyRemote({ upserts, removals, pushedDeletes })
    set({ status: 'ok', lastSync: new Date() })
  } catch (e) {
    set({ status: 'error', error: translate(e.message || String(e)) })
  } finally {
    running = false
    if (again) {
      again = false
      scheduleSync(500)
    }
  }
}

onLocalChange(() => scheduleSync())
window.addEventListener('online', () => scheduleSync(0))
window.addEventListener('focus', () => scheduleSync(0))
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') scheduleSync(0)
})
setInterval(() => {
  if (document.visibilityState === 'visible') scheduleSync(0)
}, 60_000)
