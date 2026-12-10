// Análisis de imágenes para pixel art: colores reales, cuadrícula y reducción por "color que más se repite".
// Trabaja con píxeles RGBA (como los de un canvas), sin depender del navegador.

/** Distancia entre colores (más peso al verde, como el ojo). */
export function colorDist(a, b) {
  const rm = (a[0] + b[0]) / 2
  const dr = a[0] - b[0]
  const dg = a[1] - b[1]
  const db = a[2] - b[2]
  return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db
}

export const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')
export const fromHex = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** Color de un píxel, mezclando lo transparente con blanco. */
function px(data, i) {
  const a = data[4 * i + 3] / 255
  return [data[4 * i] * a + 255 * (1 - a), data[4 * i + 1] * a + 255 * (1 - a), data[4 * i + 2] * a + 255 * (1 - a)]
}

const SEP = 9000 // dos colores más cerca que esto se consideran el mismo
const MIN_SHARE = 0.004 // un color tiene que ocupar al menos esto para contar como color propio

const keyOf = (c) => ((c[0] >> 3) << 10) | ((c[1] >> 3) << 5) | (c[2] >> 3)

/**
 * Agrupa los píxeles en cubetas de color (5 bits por canal). Con el ancho `w`, cuenta solo
 * los píxeles "estables" (iguales a sus 4 vecinos): así los bordes suavizados entre dos
 * colores no aparecen como un color nuevo (el beige entre el negro y el blanco, por ejemplo).
 */
function histogram(data, n, w) {
  let keep = null
  if (w) {
    const h = Math.floor(n / w)
    const keys = new Uint16Array(n)
    for (let i = 0; i < n; i++) keys[i] = keyOf(px(data, i))
    keep = new Uint8Array(n)
    let kept = 0
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const k = keys[i]
      if (keys[i - 1] === k && keys[i + 1] === k && keys[i - w] === k && keys[i + w] === k) { keep[i] = 1; kept++ }
    }
    if (kept < n * 0.2) keep = null // foto muy texturizada: mejor contar todo
  }
  const map = new Map()
  for (let i = 0; i < n; i++) {
    if (keep && !keep[i]) continue
    const c = px(data, i)
    const key = keyOf(c)
    let b = map.get(key)
    if (!b) { b = { r: 0, g: 0, b: 0, n: 0 }; map.set(key, b) }
    b.r += c[0]; b.g += c[1]; b.b += c[2]; b.n++
  }
  return [...map.values()].map((b) => ({ c: [b.r / b.n, b.g / b.n, b.b / b.n], n: b.n })).sort((a, b) => b.n - a.n)
}

/**
 * Colores de la imagen. Sin `count`, los detecta solos (los que ocupan una parte
 * visible de la imagen y se distinguen entre sí). Con `count`, busca esa cantidad.
 * Con `w` (ancho de la imagen) ignora los bordes suavizados.
 * Devuelve { colors: ['#rrggbb', ...] (de más a menos usado), detected }.
 */
export function imagePalette(data, n, count = null, maxAuto = 16, w = 0) {
  const hist = histogram(data, n, w)
  const total = hist.reduce((a, b) => a + b.n, 0)
  // Colores bien distintos, de más a menos frecuentes.
  const picks = []
  for (const b of hist) {
    if (picks.length >= 32) break
    if (b.n / total < MIN_SHARE && picks.length >= 2) break
    if (picks.every((p) => colorDist(p, b.c) > SEP)) picks.push(b.c)
  }
  const detected = Math.max(1, Math.min(maxAuto, picks.length))
  const k = Math.max(1, Math.min(count || detected, hist.length))
  // Si piden más colores de los detectados, agrega los más distintos que queden.
  let centers = picks.slice(0, k)
  for (const b of hist) {
    if (centers.length >= k) break
    if (centers.every((p) => colorDist(p, b.c) > SEP / 4)) centers.push(b.c)
  }
  // Ajuste fino (k-medias sobre las cubetas).
  for (let it = 0; it < 8; it++) {
    const acc = centers.map(() => [0, 0, 0, 0])
    for (const b of hist) {
      const j = nearest(b.c, centers)
      acc[j][0] += b.c[0] * b.n; acc[j][1] += b.c[1] * b.n; acc[j][2] += b.c[2] * b.n; acc[j][3] += b.n
    }
    centers = centers.map((c, j) => (acc[j][3] ? [acc[j][0] / acc[j][3], acc[j][1] / acc[j][3], acc[j][2] / acc[j][3]] : c))
  }
  // Orden: de más a menos usado.
  const use = centers.map(() => 0)
  for (const b of hist) use[nearest(b.c, centers)] += b.n
  const order = centers.map((c, j) => ({ c, n: use[j] })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n)
  return { colors: order.map((x) => toHex(x.c)), detected }
}

function nearest(c, centers) {
  let best = 0
  let bd = Infinity
  for (let j = 0; j < centers.length; j++) {
    const d = colorDist(c, centers[j])
    if (d < bd) { bd = d; best = j }
  }
  return best
}

/** Número de color (de la paleta) de cada píxel. */
export function indexPixels(data, n, hexes) {
  const centers = hexes.map(fromHex)
  const out = new Uint8Array(n)
  const cache = new Map()
  for (let i = 0; i < n; i++) {
    const key = (data[4 * i] << 24) ^ (data[4 * i + 1] << 16) ^ (data[4 * i + 2] << 8) ^ data[4 * i + 3]
    let j = cache.get(key)
    if (j === undefined) {
      j = nearest(px(data, i), centers)
      if (cache.size < 200000) cache.set(key, j)
    }
    out[i] = j
  }
  return out
}

/**
 * ¿La imagen ya es pixel art (cuadritos grandes y parejos, como un QR)?
 * Devuelve { size, ox, oy, nx, ny } con el tamaño del cuadrito en píxeles, o null.
 */
export function detectGrid(idx, w, h) {
  const xs = []
  const ys = []
  const rowStep = Math.max(1, Math.floor(h / 300))
  const colStep = Math.max(1, Math.floor(w / 300))
  for (let y = 0; y < h; y += rowStep) for (let x = 1; x < w; x++) if (idx[y * w + x] !== idx[y * w + x - 1]) xs.push(x)
  for (let x = 0; x < w; x += colStep) for (let y = 1; y < h; y++) if (idx[y * w + x] !== idx[(y - 1) * w + x]) ys.push(y)
  if (xs.length < 8 || ys.length < 8) return null
  const sample = (a) => (a.length > 4000 ? a.filter((_, i) => i % Math.ceil(a.length / 4000) === 0) : a)
  const sx = sample(xs)
  const sy = sample(ys)
  // Qué tan alineados están los cambios de color con una cuadrícula de tamaño s (1 = perfecto).
  const fit = (pts, s) => {
    let cx = 0
    let cy = 0
    for (const p of pts) {
      const a = (2 * Math.PI * p) / s
      cx += Math.cos(a); cy += Math.sin(a)
    }
    const r = Math.hypot(cx, cy) / pts.length
    const phase = ((Math.atan2(cy, cx) / (2 * Math.PI)) * s + s) % s
    return { r, phase }
  }
  // Tamaños que encajan, agrupados; nos quedamos con el grupo más grande y, en él, el que mejor encaja.
  const groups = []
  const maxS = Math.min(w, h) / 4
  for (let s = 3; s <= maxS; s += s < 20 ? 0.05 : 0.2) {
    const fx = fit(sx, s)
    if (fx.r < 0.9) continue
    const fy = fit(sy, s)
    if (fy.r < 0.9) continue
    const c = { size: s, ox: fx.phase, oy: fy.phase, score: fx.r + fy.r }
    const last = groups[groups.length - 1]
    if (last && s - last[last.length - 1].size < 0.6) last.push(c)
    else groups.push([c])
  }
  if (!groups.length) return null
  const best = groups[groups.length - 1].reduce((a, b) => (b.score > a.score ? b : a))
  const { size, ox, oy } = best
  const nx = Math.round((w - ox) / size)
  const ny = Math.round((h - oy) / size)
  if (nx < 2 || ny < 2) return null
  return { size, ox, oy, nx, ny }
}

/**
 * Reduce el mapa de colores a nx × ny cuadritos: cada cuadrito toma el color que más
 * se repite dentro de él (así no aparecen colores "de borde" que no están en la imagen).
 * Con `grid`, mira solo el centro de cada cuadrito de la imagen original.
 */
export function toCells(idx, w, h, nx, ny, nColors, grid = null) {
  const out = new Array(nx * ny)
  const counts = new Uint32Array(Math.max(1, nColors))
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      let x0, x1, y0, y1
      if (grid) {
        const cx = grid.ox + (i + 0.5) * grid.size * (grid.nx / nx)
        const cy = grid.oy + (j + 0.5) * grid.size * (grid.ny / ny)
        const r = Math.max(0.5, (grid.size * Math.min(grid.nx / nx, grid.ny / ny)) * 0.3)
        x0 = Math.floor(cx - r); x1 = Math.ceil(cx + r); y0 = Math.floor(cy - r); y1 = Math.ceil(cy + r)
      } else {
        x0 = Math.floor((i * w) / nx); x1 = Math.max(x0 + 1, Math.floor(((i + 1) * w) / nx))
        y0 = Math.floor((j * h) / ny); y1 = Math.max(y0 + 1, Math.floor(((j + 1) * h) / ny))
      }
      x0 = Math.max(0, Math.min(w - 1, x0)); x1 = Math.max(x0 + 1, Math.min(w, x1))
      y0 = Math.max(0, Math.min(h - 1, y0)); y1 = Math.max(y0 + 1, Math.min(h, y1))
      counts.fill(0)
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) counts[idx[y * w + x]]++
      let best = 0
      for (let k = 1; k < counts.length; k++) if (counts[k] > counts[best]) best = k
      out[j * nx + i] = best
    }
  }
  return out
}
