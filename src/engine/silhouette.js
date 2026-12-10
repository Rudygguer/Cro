// Figuras planas a partir de su silueta, tejidas en filas de ida y vuelta (punto bajo).
// Para cada fila se calcula dónde empieza y dónde termina; los bordes se mueven con
// aumentos, disminuciones, cadenetas extra (para crecer de golpe) o puntos sin tejer.
import { perCm, yarnMeters } from './gauge.js'
import { makeRow, fmt } from './builder.js'
import { tok, repeat, sumProduced } from './notation.js'

/**
 * Bordes de cada fila: inside(u, v) dice si el punto (u, v) está dentro de la figura,
 * con u de 0 (izquierda) a 1 (derecha) y v de 0 (abajo) a 1 (arriba).
 * Devuelve [[izquierda, derecha], ...] en número de punto, de abajo hacia arriba.
 */
export function rowEdges(inside, W, H) {
  const out = []
  for (let j = 0; j < H; j++) {
    const v = (j + 0.5) / H
    let l = -1
    let r = -1
    for (let i = 0; i < W; i++) {
      // Se mira en 3 sitios del cuadrito para no perder las puntas finas.
      const hit = [0.2, 0.5, 0.8].some((f) => inside((i + f) / W, v))
      if (hit) { if (l < 0) l = i; r = i }
    }
    if (l >= 0) out.push([l, r])
  }
  return out
}

const pts = (n) => (n === 1 ? '1 punto' : `${n} puntos`)

/**
 * Filas para una lista de bordes. Las filas impares van de izquierda a derecha
 * (como en el diagrama) y las pares, de derecha a izquierda.
 */
export function rowsForEdges(edges) {
  const rows = []
  const lefts = []
  let [pl, pr] = edges[0]
  const n0 = pr - pl + 1
  rows.push(makeRow({
    id: 'f1', label: 'F1', count: n0, tokens: repeat('sc', n0),
    text: `Cad ${n0 + 1}. Empezando en la 2ª cad desde la aguja: 1 pb en cada cad (${n0})`,
    long: `Teje ${n0 + 1} cadenetas. Empieza en la segunda cadeneta contando desde la aguja y haz 1 punto bajo en cada cadeneta. Tendrás ${n0} puntos.`,
  }))
  lefts.push(pl)
  for (let k = 1; k < edges.length; k++) {
    const prev = pr - pl + 1
    let [tl, tr] = edges[k]
    const fromLeft = k % 2 === 0 // esta fila empieza por la izquierda
    // Cuánto sale (+) o entra (−) cada borde.
    let ds = fromLeft ? pl - tl : tr - pr
    let de = fromLeft ? tr - pr : pl - tl
    de = Math.min(2, de) // al final de la fila se puede crecer 1 o 2 puntos
    const consEnd = (d) => (d >= 1 ? 1 : d === -1 ? 2 : d <= -2 ? -d : 0)
    // Al empezar: crecer 2 o más es con cadenetas nuevas (no gasta puntos de abajo).
    const consStart = (d) => (d >= 2 ? 0 : consEnd(d))
    // Si la fila queda sin puntos en el medio, se suaviza el cambio.
    while (prev - consStart(ds) - consEnd(de) < 0 || (ds < 0 && de < 0 && prev - consStart(ds) - consEnd(de) < 1 && prev > 2)) {
      if (de < 0) de++
      else if (ds < 0) ds++
      else break
    }
    if (prev - consStart(ds) - consEnd(de) < 0) { ds = 0; de = 0 }
    const mid = prev - consStart(ds) - consEnd(de)
    const start = []
    const end = []
    let startText = '1 cad, gira'
    let startLong = 'Haz 1 cadeneta y da la vuelta al tejido.'
    if (ds >= 2) {
      start.push(...repeat('csc', ds))
      startText = `Cad ${ds + 1}, gira. Empezando en la 2ª cad desde la aguja: ${ds} pb en las cad`
      startLong = `Para que la fila crezca de golpe, teje ${ds + 1} cadenetas y da la vuelta. Empieza en la segunda cadeneta desde la aguja y haz 1 punto bajo en cada una (${ds}).`
    } else if (ds === 1) {
      start.push(tok('inc'))
      startText = '1 cad, gira, aum'
      startLong = 'Haz 1 cadeneta, da la vuelta y haz 1 aumento en el primer punto.'
    } else if (ds === -1) {
      start.push(tok('dec'))
      startText = '1 cad, gira, dism'
      startLong = 'Haz 1 cadeneta, da la vuelta y haz 1 disminución con los dos primeros puntos.'
    } else if (ds <= -2) {
      start.push(...repeat('skip', -ds))
      startText = `Gira sin cadeneta, ${-ds} pd, 1 cad`
      startLong = `Da la vuelta sin hacer cadeneta y haz ${-ds} puntos deslizados (no cuentan como puntos: sirven para "caminar" hasta donde empieza la fila). Luego haz 1 cadeneta.`
    }
    let endText = ''
    let endLong = ''
    if (de === 2) { end.push(tok('sc3')); endText = '3 pb en el último punto'; endLong = 'En el último punto haz 3 puntos bajos.' }
    else if (de === 1) { end.push(tok('inc')); endText = 'aum en el último punto'; endLong = 'En el último punto haz 1 aumento.' }
    else if (de === -1) { end.push(tok('dec')); endText = 'dism con los 2 últimos'; endLong = 'Termina con 1 disminución con los dos últimos puntos.' }
    else if (de <= -2) { end.push(...repeat('skip', -de)); endText = `deja ${pts(-de)} sin tejer`; endLong = `Deja los últimos ${-de} puntos sin tejer.` }
    const tokens = [...start, ...repeat('sc', mid), ...end]
    const count = sumProduced(tokens)
    const parts = [startText]
    if (mid) parts.push(ds >= 2 ? `${mid} pb en los puntos` : `${mid} pb`)
    if (endText) parts.push(endText)
    rows.push(makeRow({
      id: `f${k + 1}`, label: `F${k + 1}`, tokens, count,
      text: `${parts.join(', ')} (${count})`,
      long: `${startLong} ${mid ? `Haz ${mid === 1 ? '1 punto bajo' : `${mid} puntos bajos`}${ds >= 2 ? ' sobre los puntos de la fila anterior' : ''}.` : ''} ${endLong} Tendrás ${count} puntos.`.replace(/\s+/g, ' ').trim(),
    }))
    // Nuevos bordes reales
    if (fromLeft) { pl -= ds; pr += de } else { pr += ds; pl -= de }
    lefts.push(pl)
  }
  return { rows, lefts }
}

/**
 * Figura plana por silueta. inside(u, v) define la forma dentro de un rectángulo
 * de width × height cm.
 */
export function silhouette({ title, inside, width, height, gauge, intro, outro, extraRows = [], notes }) {
  const { st, row } = perCm(gauge)
  const W = Math.max(3, Math.round(width * st))
  const H = Math.max(3, Math.round(height * row))
  const edges = rowEdges(inside, W, H)
  const { rows, lefts } = rowsForEdges(edges)
  const all = [...rows, ...extraRows]
  const total = all.reduce((a, r) => a + (r.count || 0), 0)
  const maxW = Math.max(...rows.map((r) => r.count))
  return {
    title,
    sections: [{
      id: 's1',
      title: 'Instrucciones',
      intro: intro || 'Se teje en filas de ida y vuelta, de abajo hacia arriba. Los bordes van cambiando para dibujar la figura.',
      rows: all,
      outro: outro || 'Final: corta la hebra y escóndela, o déjala larga para coser.',
    }],
    chart: { type: 'rows', rowIds: rows.map((r) => r.id), rows: rows.map((r) => r.tokens), foundation: rows[0].count, lefts, width: W },
    size: `Medida aproximada: ${fmt(maxW / st)} cm de ancho × ${fmt(rows.length / row)} cm de alto.`,
    meters: yarnMeters(total, gauge),
    notes,
  }
}

// ---------- Formas ----------
const inEllipse = (u, v, cx, cy, rx, ry) => ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1

export const SILHOUETTES = {
  /** Luna creciente: un círculo al que le falta otro círculo corrido. */
  luna: (u, v) => inEllipse(u, v, 0.5, 0.5, 0.5, 0.5) && !inEllipse(u, v, 0.86, 0.58, 0.47, 0.47),
  /** Gota: punta arriba y redonda abajo. */
  gota: (u, v) => {
    const y = 1 - v // 0 arriba
    const half = 0.5 * Math.sin(Math.PI * Math.min(1, y)) * Math.sin((Math.PI * Math.min(1, y)) / 2) / 0.77
    return Math.abs(u - 0.5) <= half
  },
  /** Pez parado: la boca abajo, cuerpo ovalado y la cola en abanico arriba. */
  pez: (u, v) => {
    if (inEllipse(u, v, 0.5, 0.36, 0.5, 0.36)) return true
    if (v < 0.66) return false
    const t = (v - 0.66) / 0.34
    return Math.abs(u - 0.5) <= 0.08 + 0.4 * t * t
  },
  /** Ala de mariposa: redondeada arriba y más angosta hacia el cuerpo (a la izquierda). */
  ala: (u, v) => inEllipse(u, v, 0.55, 0.55, 0.45, 0.45) && v >= 0.1 + 0.25 * (1 - u) ** 2,
}
