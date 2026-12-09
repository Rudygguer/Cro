// Sincronización con la nube (Supabase) usando una clave de sincronización.
// No hay cuentas ni correos: quien conoce la clave ve esos patrones. La base de
// datos solo guarda una huella de la clave, y la tabla no se puede leer
// directamente; solo con las funciones crochet_pull / crochet_push y la clave.
import { useSyncExternalStore } from 'react'
import { createClient } from '@supabase/supabase-js'
import { localSnapshot, applyRemote, onLocalChange } from './store.js'
import { plan } from './syncPlan.js'

const SUPABASE_URL = 'https://pueazivfmzlfmhyqfkij.supabase.co'
const SUPABASE_KEY = 'sb_publishable_191dRgcYLSus3Wn800dBUw_BmP8lZZP'
const KEY_STORAGE = 'crochet.clave.v1'
export const MIN_KEY = 12

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

function readKey() {
  try {
    return localStorage.getItem(KEY_STORAGE) || null
  } catch {
    return null
  }
}

// ---------- Estado ----------

let state = { key: readKey(), status: 'idle', lastSync: null, error: null, remoteCount: null }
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

/** Activa la sincronización en este aparato con la clave dada. */
export async function connect(key) {
  const k = key.trim()
  if (k.length < MIN_KEY) throw new Error(`La clave debe tener al menos ${MIN_KEY} caracteres.`)
  try {
    localStorage.setItem(KEY_STORAGE, k)
  } catch {
    // sin localStorage: la clave dura mientras la página esté abierta
  }
  set({ key: k, lastSync: null, error: null, remoteCount: null })
  await sync()
  if (state.status === 'error') throw new Error(state.error)
}

/** Deja de sincronizar en este aparato (los patrones se quedan aquí y en la nube). */
export function disconnect() {
  try {
    localStorage.removeItem(KEY_STORAGE)
  } catch {
    // nada que hacer
  }
  clearTimeout(timer)
  set({ key: null, status: 'idle', lastSync: null, error: null, remoteCount: null })
}

function translate(msg) {
  if (/fetch|network|Failed to/i.test(msg)) return 'No hay conexión a internet. Se sincronizará cuando vuelva.'
  if (/al menos/i.test(msg)) return msg
  return msg
}

// ---------- Sincronización ----------
// Gana el cambio más reciente (según updatedAt) de cada patrón.

let timer = null
let running = false
let again = false

function scheduleSync(delay = 1500) {
  if (!state.key) return
  clearTimeout(timer)
  timer = setTimeout(sync, delay)
}

export async function sync() {
  const key = state.key
  if (!key) return
  if (running) {
    again = true
    return
  }
  running = true
  set({ status: 'syncing', error: null })
  try {
    const { data: rows, error } = await supabase.rpc('crochet_pull', { p_key: key })
    if (error) throw error
    const { upserts, removals, toPush, pushedDeletes } = plan(localSnapshot(), rows)
    for (let i = 0; i < toPush.length; i += 200) {
      const { error: upErr } = await supabase.rpc('crochet_push', { p_key: key, p_rows: toPush.slice(i, i + 200) })
      if (upErr) throw upErr
    }
    if (state.key !== key) return // se desconectó mientras tanto
    applyRemote({ upserts, removals, pushedDeletes })
    const alive = new Set(rows.filter((r) => !r.deleted).map((r) => r.id))
    for (const p of toPush) {
      if (p.deleted) alive.delete(p.id)
      else alive.add(p.id)
    }
    set({ status: 'ok', lastSync: new Date(), remoteCount: alive.size })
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
if (state.key) scheduleSync(0)
