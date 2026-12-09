// Guardado de patrones. Por ahora vive en el navegador (localStorage);
// toda la página usa solo estas funciones, así luego se puede cambiar
// por una base de datos en la nube sin tocar el resto.
import { useSyncExternalStore } from 'react'
import { DEFAULT_GAUGE } from './engine/gauge.js'

const KEY = 'crochet.patrones.v1'
const SETTINGS = 'crochet.ajustes.v1'
const listeners = new Set()

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

let patterns = read(KEY, [])
let settings = { gauge: DEFAULT_GAUGE, explain: true, ...read(SETTINGS, {}) }

function emit() {
  for (const l of listeners) l()
}

function persist() {
  localStorage.setItem(KEY, JSON.stringify(patterns))
  emit()
}

function subscribe(l) {
  listeners.add(l)
  return () => listeners.delete(l)
}

window.addEventListener('storage', (e) => {
  if (e.key === KEY) patterns = read(KEY, [])
  if (e.key === SETTINGS) settings = { ...settings, ...read(SETTINGS, {}) }
  emit()
})

export const usePatterns = () => useSyncExternalStore(subscribe, () => patterns)
export const usePattern = (id) => useSyncExternalStore(subscribe, () => patterns.find((p) => p.id === id))
export const useSettings = () => useSyncExternalStore(subscribe, () => settings)

export function updateSettings(change) {
  settings = { ...settings, ...change }
  localStorage.setItem(SETTINGS, JSON.stringify(settings))
  emit()
}

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2))

export function createPattern({ name, shapeId, params, gauge }) {
  const now = new Date().toISOString()
  const rec = {
    id: newId(),
    name,
    shapeId,
    params,
    gauge,
    notes: '',
    progress: { index: 0, repeats: {}, stitches: 0 },
    finished: false,
    createdAt: now,
    updatedAt: now,
  }
  patterns = [rec, ...patterns]
  persist()
  return rec
}

export function updatePattern(id, change) {
  patterns = patterns.map((p) => (p.id === id ? { ...p, ...change, updatedAt: new Date().toISOString() } : p))
  persist()
}

export function deletePattern(id) {
  patterns = patterns.filter((p) => p.id !== id)
  persist()
}

/** Copia de seguridad: todos los patrones en un archivo. */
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
