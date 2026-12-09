import { distribute, shortText, longText, sumProduced } from './notation.js'

/** Crea una fila/vuelta del patrón. */
export function makeRow({ id, label, text, long, count, tokens, notes = [], blo = false }) {
  return { id, label, text, long, count, tokens: tokens || null, notes, blo }
}

/** Fila escrita a partir de tokens (texto corto y explicado). */
export function tokenRow({ id, label, tokens, notes = [], blo = false, lead = '' }) {
  const bloShort = blo ? 'Solo por la hebra de atrás: ' : ''
  const bloLong = blo
    ? 'Teje esta vuelta metiendo la aguja solo por la hebra de atrás de cada punto (así se forma un borde). '
    : ''
  return makeRow({
    id,
    label,
    tokens,
    blo,
    notes,
    count: sumProduced(tokens),
    text: lead + bloShort + shortText(tokens),
    long: bloLong + longText(tokens),
  })
}

/** Primera vuelta en anillo mágico. */
export function ringRow({ id, start }) {
  return makeRow({
    id,
    label: 'V1',
    count: start,
    tokens: Array.from({ length: start }, () => ({ k: 'sc' })),
    text: `${start} pb en un anillo mágico (${start})`,
    long: `Haz un anillo mágico y teje dentro ${start} puntos bajos. Tira de la hebra suelta para cerrar el anillo.`,
  })
}

/**
 * Convierte una lista de conteos (uno por vuelta, empezando por el anillo)
 * en vueltas con instrucciones.
 */
export function roundsFromCounts(counts, { prefix = 'r', stagger = true, bloRows = new Set(), notes = {} } = {}) {
  const rows = [ringRow({ id: `${prefix}1`, start: counts[0] })]
  rows[0].notes = notes[0] || []
  let changeCount = 0
  for (let i = 1; i < counts.length; i++) {
    const prev = counts[i - 1]
    const cur = counts[i]
    let shift = 0
    if (cur !== prev) {
      shift = stagger && changeCount % 2 === 1 ? 0.5 : 0
      changeCount++
    }
    rows.push(
      tokenRow({
        id: `${prefix}${i + 1}`,
        label: `V${i + 1}`,
        tokens: distribute(prev, cur, shift),
        blo: bloRows.has(i),
        notes: notes[i] || [],
      }),
    )
  }
  return rows
}

/** Ajusta los conteos para que cada vuelta cambie como mucho 6 puntos. */
export function smoothCounts(targets, { start = 6, quantum = 6, min = start, maxStep = 6 } = {}) {
  const q = (v) => Math.max(min, Math.round(v / quantum) * quantum)
  const c = targets.map(q)
  c[0] = start
  let changed = true
  let guard = 0
  while (changed && guard++ < 1000) {
    changed = false
    for (let i = 1; i < c.length; i++) {
      if (c[i] > c[i - 1] + maxStep) { c[i] = c[i - 1] + maxStep; changed = true }
      if (c[i - 1] > c[i] + maxStep) {
        if (i - 1 === 0) { c[i] = c[i - 1] - maxStep; changed = true }
        else { c[i - 1] = c[i] + maxStep; changed = true }
      }
      if (c[i] < min) { c[i] = min; changed = true }
      // Como mucho se puede duplicar (aum en todo) o reducir a la mitad (dism en todo).
      if (c[i] > 2 * c[i - 1]) { c[i] = 2 * c[i - 1]; changed = true }
      if (c[i] < Math.ceil(c[i - 1] / 2)) { c[i] = Math.ceil(c[i - 1] / 2 / quantum) * quantum; changed = true }
    }
  }
  // Quita picos o valles de una o dos vueltas (subir y bajar enseguida).
  for (let i = 1; i < c.length - 1; i++) {
    for (const span of [1, 2]) {
      const j = i + span
      if (j >= c.length) continue
      const mid = c.slice(i, j)
      if (!mid.every((v) => v === mid[0])) continue
      const a = c[i - 1]
      const b = c[j]
      if ((mid[0] > a && mid[0] > b) || (mid[0] < a && mid[0] < b)) {
        const v = mid[0] > a ? Math.max(a, b) : Math.min(a, b)
        for (let k = i; k < j; k++) c[k] = v
      }
    }
  }
  return c
}

/** Etiqueta para un rango de vueltas: "V3" o "V3–V7". */
export function rangeLabel(rows) {
  if (rows.length === 1) return rows[0].label
  return `${rows[0].label}–${rows[rows.length - 1].label}`
}

/**
 * Agrupa vueltas seguidas iguales (mismo texto, sin notas) para mostrarlas
 * como "V8–V12: 1 pb en cada punto (36)".
 */
export function groupRows(rows) {
  const groups = []
  for (const row of rows) {
    const last = groups[groups.length - 1]
    if (
      last &&
      row.text === last.rows[0].text &&
      row.notes.length === 0 &&
      last.rows[last.rows.length - 1].notes.length === 0 &&
      row.tokens
    ) {
      last.rows.push(row)
    } else {
      groups.push({ rows: [row] })
    }
  }
  return groups.map((g) => ({ ...g, label: rangeLabel(g.rows), first: g.rows[0] }))
}

export const fmt = (n) => (Math.round(n * 10) / 10).toLocaleString('es', { maximumFractionDigits: 1 })
