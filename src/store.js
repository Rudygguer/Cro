// Guardado de patrones. Siempre se guardan en el navegador (así la página
// funciona sin internet) y, si iniciaste sesión, cloud.js los sincroniza
// con la nube.
import { useSyncExternalStore } from 'react'
import { DEFAULT_GAUGE } from './engine/gauge.js'

const KEY = 'crochet.patrones.v1'
const DELETED = 'crochet.borrados.v1'
const SETTINGS = 'crochet.ajustes.v1'
const listeners = new Set()
const changeListeners = new Set()

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Sin espacio o sin permiso: los datos siguen en memoria mientras la página esté abierta.
  }
}

let patterns = read(KEY, [])
// Patrones borrados que aún hay que borrar en la nube: { id: fecha }
let deleted = read(DELETED, {})
let settings = { gauge: DEFAULT_GAUGE, explain: true, ...read(SETTINGS, {}) }

function emit() {
  for (const l of listeners) l()
}

/** Guarda y avisa; `local` indica que el cambio lo hizo la persona (hay que subirlo). */
function persist(local = true) {
  write(KEY, patterns)
  write(DELETED, deleted)
  emit()
  if (local) for (const l of changeListeners) l()
}

function subscribe(l) {
  listeners.add(l)
  return () => listeners.delete(l)
}

window.addEventListener('storage', (e) => {
  if (e.key === KEY) patterns = read(KEY, [])
  if (e.key === DELETED) deleted = read(DELETED, {})
  if (e.key === SETTINGS) settings = { ...settings, ...read(SETTINGS, {}) }
  emit()
})

export const usePatterns = () => useSyncExternalStore(subscribe, () => patterns)
export const usePattern = (id) => useSyncExternalStore(subscribe, () => patterns.find((p) => p.id === id))
export const useSettings = () => useSyncExternalStore(subscribe, () => settings)

export function updateSettings(change) {
  settings = { ...settings, ...change }
  write(SETTINGS, settings)
  emit()
}

const newId = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
      })
const now = () => new Date().toISOString()

export function createPattern({ name, shapeId, params, gauge }) {
  const t = now()
  const rec = {
    id: newId(),
    name,
    shapeId,
    params,
    gauge,
    notes: '',
    progress: { index: 0, repeats: {}, stitches: 0 },
    finished: false,
    createdAt: t,
    updatedAt: t,
  }
  patterns = [rec, ...patterns]
  persist()
  return rec
}

export function updatePattern(id, change) {
  patterns = patterns.map((p) => (p.id === id ? { ...p, ...change, updatedAt: now() } : p))
  persist()
}

export function deletePattern(id) {
  patterns = patterns.filter((p) => p.id !== id)
  deleted = { ...deleted, [id]: now() }
  persist()
}

// ---------- Para la sincronización ----------

/** Avisa cada vez que la persona cambia algo. */
export function onLocalChange(cb) {
  changeListeners.add(cb)
  return () => changeListeners.delete(cb)
}

export const localSnapshot = () => ({ patterns, deleted })

/**
 * Aplica lo que vino de la nube: `upserts` reemplazan o agregan patrones,
 * `removals` los quitan. `pushedDeletes` son borrados que ya llegaron a la nube.
 */
export function applyRemote({ upserts = [], removals = [], pushedDeletes = [] }) {
  if (!upserts.length && !removals.length && !pushedDeletes.length) return
  const byId = new Map(patterns.map((p) => [p.id, p]))
  for (const p of upserts) {
    const cur = byId.get(p.id)
    // Si mientras tanto lo cambiaste aquí, se queda tu versión (se subirá en la próxima sincronización).
    if (!cur || new Date(p.updatedAt) >= new Date(cur.updatedAt)) byId.set(p.id, p)
  }
  for (const id of removals) byId.delete(id)
  patterns = [...byId.values()].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
  if (pushedDeletes.length) {
    deleted = { ...deleted }
    for (const id of pushedDeletes) delete deleted[id]
  }
  persist(false)
}

// ---------- Copia de seguridad ----------

/** Todos los patrones en un archivo. */
export function exportJson() {
  return JSON.stringify({ app: 'crochet', version: 1, patterns }, null, 2)
}

/** Importa una copia de seguridad; devuelve cuántos patrones nuevos agregó. */
export function importJson(text) {
  const data = JSON.parse(text)
  if (!data || !Array.isArray(data.patterns)) throw new Error('El archivo no es una copia de Crochet.')
  const known = new Set(patterns.map((p) => p.id))
  const fresh = data.patterns.filter((p) => p && p.id && p.shapeId && !known.has(p.id))
  patterns = [...fresh, ...patterns]
  persist()
  return fresh.length
}
