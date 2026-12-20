// Mosaico overlay: un dibujo de dos colores que se teje en filas, siempre por el derecho,
// cortando el hilo al final de cada fila.
//
// Cómo se teje:
// - Cada fila usa un solo color y los colores se turnan: fila 1 color A, fila 2 color B, fila 3 A…
// - Casi todo es punto bajo por la hebra de atrás ("pbt").
// - Donde el dibujo pide el color de la fila de abajo, se teje una "X": un punto alto por delante,
//   en la hebra delantera del punto de dos filas más abajo (que es del mismo color). Ese punto alto
//   tapa el punto de la fila de en medio.
//
// Cómo se guarda el dibujo: cada cuadrito vale 0 (color A) o 1 (color B), fila por fila desde arriba
// (igual que el pixel art). La fila r (contando desde abajo, empezando en 0) se teje en el color r % 2.
// Un cuadrito "distinto" es uno cuyo color no es el de su fila: se ve así porque lo tapa una X de la
// fila de arriba.
//
// Reglas (si no se cumplen, el dibujo no se puede tejer):
// 1. La primera fila no puede tener cuadritos distintos (no hay X que pueda taparla).
// 2. La última fila tampoco (no hay fila encima que los tape).
// 3. No puede haber dos cuadritos distintos uno encima del otro (sería una X encima de otra X).
// Dicho de otra forma: en cada columna, cada mancha de color empieza y termina en una fila de su color.
import { perCm, yarnMeters } from './gauge.js'
import { makeRow, fmt } from './builder.js'
import { colorById, colorNames, encodeCells, decodeCells } from './pixel.js'

export const MOSAIC_MAX = 400
export const EDGE_MAX = 3

// ---------- Reglas ----------

/** Fila (desde abajo, empezando en 0) del cuadrito de la fila y de arriba. */
const rowOfY = (h, y) => h - 1 - y

/** ¿El cuadrito tiene un color distinto al de su fila? */
export const isOff = (cells, w, h, x, y) => cells[y * w + x] !== rowOfY(h, y) % 2

/**
 * Revisa el dibujo. Devuelve { bad: Set de índices, bottom, top, stacked }:
 * cuántos cuadritos rompen cada regla.
 */
export function checkMosaic(cells, w, h) {
  const bad = new Set()
  let bottom = 0
  let top = 0
  let stacked = 0
  for (let y = 0; y < h; y++) {
    const r = rowOfY(h, y)
    for (let x = 0; x < w; x++) {
      if (!isOff(cells, w, h, x, y)) continue
      const i = y * w + x
      if (r === 0) { bad.add(i); bottom++; continue }
      if (r === h - 1) { bad.add(i); top++; continue }
      // y - 1 es la fila de arriba
      if (y > 0 && isOff(cells, w, h, x, y - 1)) {
        if (!bad.has(i)) stacked++
        bad.add(i)
        bad.add(i - w)
      }
    }
  }
  return { bad, bottom, top, stacked, ok: bad.size === 0 }
}

/**
 * Arregla el dibujo para que se pueda tejer, cambiando lo menos posible:
 * de abajo hacia arriba, cuando un cuadrito distinto no se puede tejer, toma el color de su fila.
 * Devuelve { cells, changed }.
 */
export function fixMosaic(cells, w, h) {
  const out = cells.slice()
  let changed = 0
  for (let y = h - 1; y >= 0; y--) {
    const r = rowOfY(h, y)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (out[i] === r % 2) continue
      const below = y + 1 < h && out[i + w] !== (r - 1) % 2
      if (r === 0 || r === h - 1 || below) {
        out[i] = r % 2
        changed++
      }
    }
  }
  return { cells: out, changed }
}

/** Puntos de cada fila: true donde va una X (punto alto por delante). Índice como las celdas. */
export function stitchesOf(cells, w, h) {
  const xs = new Uint8Array(w * h)
  for (let y = 0; y < h - 1; y++) {
    // la X va en la fila de arriba (y - 1) del cuadrito distinto, que es y
    for (let x = 0; x < w; x++) {
      if (y >= 1 && rowOfY(h, y) >= 1 && isOff(cells, w, h, x, y)) xs[(y - 1) * w + x] = 1
    }
  }
  return xs
}

// ---------- Colores por franjas ----------

/**
 * Par de colores de la fila r (0 = abajo). `bands` es una lista de { from, colors: [a, b] }
 * donde `from` es el número de fila (1 = la de abajo) en que empieza esa franja.
 */
export function pairOfRow(r, colors, bands = []) {
  let pair = colors
  for (const b of bands) if (r + 1 >= b.from && b.colors?.length === 2) pair = b.colors
  return pair
}
/** Color (id) con que se teje la fila r. */
export const yarnOfRow = (r, colors, bands) => pairOfRow(r, colors, bands)[r % 2]
/** Color que se ve en el cuadrito de la fila r con valor v. */
export function lookOf(r, v, h, colors, bands) {
  if (v === r % 2 || r + 1 >= h) return yarnOfRow(r, colors, bands)
  return yarnOfRow(r + 1, colors, bands)
}

// ---------- Patrones de ejemplo (diseños propios) ----------

// Hay dos formas de escribir un ejemplo ('#' = color B, '.' = color A, de arriba hacia abajo):
// - `art`: todas las filas.
// - `rows`: solo las filas del color B (las pares contando desde abajo). Las filas de en medio
//   (color A) se calculan solas: un cuadrito es B solo si tiene B arriba y abajo. Así el dibujo
//   siempre se puede tejer. Arriba y abajo se agrega una fila lisa de color A.
export const MOSAIC_EXAMPLES = {
  practica: {
    name: 'Posavasos de práctica',
    note: 'Pequeño y rápido: ideal para aprender. Pocas X y bien separadas.',
    colors: ['blanco', 'azul'],
    rows: [
      '.#.#.#.#.#.#.#.#.',
      '.....#######.....',
      '.#...#.###.#...#.',
      '.....#######.....',
      '.#.#.#.#.#.#.#.#.',
    ],
  },
  greca: {
    name: 'Greca',
    note: 'Una cenefa clásica de ganchos.',
    colors: ['beige', 'vinotinto'],
    art: [
      '...................',
      '.#################.',
      '...................',
      '.#######...#######.',
      '.#.....#...#.....#.',
      '.#.###.#####.###.#.',
      '.#.#.#.......#.#.#.',
      '.#.#.#########.#.#.',
      '.#...............#.',
      '.#################.',
      '...................',
    ],
  },
  rombos: {
    name: 'Rombos',
    note: 'Rombos encajados: quedan muy bien en mantas.',
    colors: ['blanco', 'verde-oscuro'],
    rows: [
      '.#######.#######.',
      '.###.###.###.###.',
      '.#.....#.#.....#.',
      '.###.###.###.###.',
      '.#######.#######.',
    ],
  },
  zigzag: {
    name: 'Zigzag',
    note: 'Ondas de puntitos entre dos líneas.',
    colors: ['celeste', 'azul-marino'],
    rows: [
      '.#################.',
      '.#...#...#...#...#.',
      '..#.#.#.#.#.#.#.#..',
      '...#...#...#...#...',
      '.#################.',
    ],
  },
  corazones: {
    name: 'Corazones',
    note: 'Dos corazones dentro de un marco.',
    colors: ['rosado', 'fucsia'],
    rows: [
      '.###################.',
      '.#..##.##...##.##..#.',
      '.#..#####...#####..#.',
      '.#...###.....###...#.',
      '.#....#.......#....#.',
      '.###################.',
    ],
  },
  cruces: {
    name: 'Cruces',
    note: 'Cruces sueltas sobre fondo de puntitos.',
    colors: ['beige', 'cafe'],
    art: [
      '...............',
      '.#.#.#.#.#.#.#.',
      '...............',
      '.#.#.#####.#.#.',
      '.....#...#.....',
      '.#####.#.#####.',
      '.....#...#.....',
      '.#.#.#####.#.#.',
      '...............',
      '.#.#.#.#.#.#.#.',
      '...............',
    ],
  },
}

/** Filas completas de un ejemplo (de arriba hacia abajo). */
export function exampleArt(ex) {
  if (ex.art) return ex.art
  const w = ex.rows[0].length
  const plain = '.'.repeat(w)
  const out = [plain]
  ex.rows.forEach((row, k) => {
    out.push(row)
    const next = ex.rows[k + 1]
    out.push(next ? Array.from(row, (c, i) => (c === '#' && next[i] === '#' ? '#' : '.')).join('') : plain)
  })
  return out
}

/** Dibujo de ejemplo listo para el editor: { w, h, cells (texto), colors }. */
export function mosaicExample(id) {
  const ex = MOSAIC_EXAMPLES[id]
  const art = exampleArt(ex)
  const h = art.length
  const w = art[0].length
  const raw = art.join('').split('').map((c) => (c === '#' ? 1 : 0))
  // Por si algún ejemplo quedó con un cuadrito imposible, se arregla al cargarlo.
  const { cells } = fixMosaic(raw, w, h)
  return { w, h, cells: encodeCells(cells), colors: [...ex.colors] }
}

export const MOSAIC_DEFAULT = { ...mosaicExample('practica'), name: 'Mi mosaico', edge: 1, left: false, finish: 'flecos', bands: [] }

// ---------- Herramientas de dibujo ----------

/** Repite el dibujo nx veces a lo ancho y ny veces a lo alto. */
export function tileCells(cells, w, h, nx, ny) {
  const W = w * nx
  const H = h * ny
  const out = new Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) out[y * W + x] = cells[(y % h) * w + (x % w)]
  return { cells: out, w: W, h: H }
}

/** Voltea el dibujo como en un espejo (izquierda ↔ derecha). */
export function flipX(cells, w, h) {
  const out = new Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = cells[y * w + (w - 1 - x)]
  return out
}

/** Cambia el tamaño: agrega o quita cuadritos arriba y a la derecha (la fila 1 no se mueve). */
export function resizeMosaic(cells, w, h, W, H) {
  const out = new Array(W * H)
  for (let y = 0; y < H; y++) {
    const r = H - 1 - y
    for (let x = 0; x < W; x++) {
      const oy = h - 1 - r
      out[y * W + x] = x < w && oy >= 0 && oy < h ? cells[oy * w + x] : r % 2
    }
  }
  return out
}

/**
 * Convierte una imagen (RGBA de w × h) en un mosaico: lo oscuro se vuelve color B y lo claro color A,
 * con el corte en `threshold` (0..255). Después se arregla para que se pueda tejer.
 */
export function imageToMosaic(data, w, h, threshold = 128, invert = false) {
  const cells = new Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const a = data[4 * i + 3] / 255
    const lum = (0.299 * data[4 * i] + 0.587 * data[4 * i + 1] + 0.114 * data[4 * i + 2]) * a + 255 * (1 - a)
    const dark = lum < threshold
    cells[i] = dark !== invert ? 1 : 0
  }
  return fixMosaic(cells, w, h)
}

// ---------- Texto de las filas ----------

/** Busca la mejor forma de escribir la lista como prefijo + [unidad] ×N + sufijo. */
export function compressList(items) {
  const n = items.length
  let best = null
  for (let L = 1; L <= n / 2; L++) {
    for (let s = 0; s + 2 * L <= n; s++) {
      let k = 1
      while (s + (k + 1) * L <= n) {
        let same = true
        for (let j = 0; j < L; j++) if (items[s + k * L + j] !== items[s + j]) { same = false; break }
        if (!same) break
        k++
      }
      if (k < 2) continue
      const saved = (k - 1) * L
      if (!best || saved > best.saved || (saved === best.saved && L < best.L)) best = { s, L, k, saved }
    }
  }
  if (!best || best.saved < 2) return [{ list: items }]
  return [
    ...(best.s > 0 ? compressList(items.slice(0, best.s)) : []),
    { unit: items.slice(best.s, best.s + best.L), times: best.k },
    ...(best.s + best.L * best.k < n ? compressList(items.slice(best.s + best.L * best.k)) : []),
  ]
}

/** Grupos de puntos seguidos iguales: ['pbt', 'pbt', 'X'] → ['2 pbt', 'X']. */
function groupText(list) {
  const out = []
  for (let i = 0; i < list.length;) {
    let j = i
    while (j < list.length && list[j] === list[i]) j++
    const n = j - i
    out.push(list[i] === 'X' ? (n === 1 ? 'X' : `${n} X`) : `${n} ${list[i]}`)
    i = j
  }
  return out
}

/** Texto corto de los puntos del cuerpo de la fila, con repeticiones entre corchetes. */
export function bodyText(list) {
  if (!list.length) return ''
  // Primero agrupamos tramos ("3 pbt"), luego buscamos repeticiones de esos tramos.
  const parts = compressList(groupText(list))
  return parts.map((p) => (p.list ? p.list.join(', ') : `[${p.unit.join(', ')}] ×${p.times}`)).join(', ')
}

/** Texto explicado de los puntos del cuerpo de la fila. */
function bodyLong(list, below) {
  const out = []
  for (let i = 0; i < list.length;) {
    let j = i
    while (j < list.length && list[j] === list[i]) j++
    const n = j - i
    out.push(list[i] === 'X'
      ? `${n === 1 ? '1 punto alto' : `${n} puntos altos`} por delante (en la hebra delantera de la fila ${below})`
      : `${n === 1 ? '1 punto bajo' : `${n} puntos bajos`} por la hebra de atrás`)
    i = j
  }
  return out.join(', luego ')
}

export const FINISHES = {
  flecos: { name: 'Dejar flecos', text: 'Las hebras de cada fila se dejan largas, se anudan de a dos y se emparejan con tijera.' },
  borde: { name: 'Esconderlas con un borde', text: 'Las hebras se cortan cortas y se tapan tejiendo un borde por encima en los dos lados.' },
}

// ---------- Patrón ----------

/** Patrón completo de un mosaico overlay. */
export function mosaicPattern({ w, h, cells, colors, bands = [], edge = 1, left = false, finish = 'flecos', name, gauge }) {
  w = Math.round(Number(w))
  h = Math.round(Number(h))
  edge = Math.max(0, Math.min(EDGE_MAX, Math.round(Number(edge) || 0)))
  if (!(w >= 2 && h >= 3 && w <= MOSAIC_MAX && h <= MOSAIC_MAX)) throw new Error(`el dibujo tiene que medir entre 2 y ${MOSAIC_MAX} cuadritos de ancho y entre 3 y ${MOSAIC_MAX} de alto`)
  if (!colors || colors.length !== 2) throw new Error('el mosaico usa exactamente 2 colores')
  bands = (bands || []).filter((b) => b && Number(b.from) >= 1 && b.colors?.length === 2).map((b) => ({ from: Math.round(Number(b.from)), colors: b.colors })).sort((a, b) => a.from - b.from)

  const raw = decodeCells(cells || '', w * h).map((v) => (v ? 1 : 0))
  const check = checkMosaic(raw, w, h)
  const fixed = check.ok ? { cells: raw, changed: 0 } : fixMosaic(raw, w, h)
  const grid = fixed.cells
  const xs = stitchesOf(grid, w, h)
  const W = w + 2 * edge

  // Nombres de todos los colores que aparecen
  const used = []
  const addUsed = (id) => { if (!used.includes(id)) used.push(id) }
  for (let r = 0; r < h; r++) addUsed(yarnOfRow(r, colors, bands))
  const names = colorNames(used)
  const nameOf = (id) => names[used.indexOf(id)]

  const { st, row } = perCm(gauge)
  const tail = finish === 'flecos' ? 15 : 10 // cm de hebra al empezar y al terminar cada fila
  const rows = []
  const sts = new Map() // color → puntos bajos equivalentes
  const tails = new Map() // color → cantidad de hebras sueltas
  const add = (m, k, n) => m.set(k, (m.get(k) || 0) + n)
  const side = left ? 'izquierda' : 'derecha'
  const arrow = left ? '→' : '←'

  for (let r = 0; r < h; r++) {
    const y = h - 1 - r
    const yarn = yarnOfRow(r, colors, bands)
    const cname = nameOf(yarn)
    const order = Array.from({ length: w }, (_, k) => (left ? k : w - 1 - k))
    const list = order.map((x) => (xs[y * w + x] ? 'X' : 'pbt'))
    const nX = list.filter((t) => t === 'X').length
    add(sts, yarn, W + nX * 1.4)
    add(tails, yarn, 2)
    const prev = r >= 1 ? yarnOfRow(r - 1, colors, bands) : null
    if (r === 0) {
      rows.push(makeRow({
        id: `m${r + 1}`,
        label: `F${r + 1}`,
        count: W,
        tokens: null,
        text: `${cname}: ${W + 1} cad. Empezando en la 2ª cad desde la aguja, 1 pb en cada cad (${W}). Corta.`,
        long: `Con el hilo ${cname}, deja una hebra de ${tail} cm y teje una cadeneta de ${W + 1} puntos. `
          + `Empezando en la segunda cadeneta desde la aguja, haz 1 punto bajo en cada cadeneta. Tendrás ${W} puntos. `
          + `Corta el hilo dejando otra hebra de ${tail} cm. No des la vuelta: todas las filas se tejen por el derecho, empezando por la ${side}.`,
      }))
      continue
    }
    const edgeShort = edge ? `${edge} pb` : ''
    const body = bodyText(list)
    const startShort = edge ? `pb de pie en el 1er punto${edge > 1 ? `, ${edge - 1} pb` : ''}` : 'une el hilo con 1 pbt de pie'
    const bodyForText = edge ? body : bodyText(list.slice(1))
    const text = `${cname} ${arrow} ${startShort}, ${bodyForText}${edge ? `, ${edgeShort}` : ''} (${W}). Corta.`
    const below = r - 1 // número de la fila de dos más abajo (1-based r+1-2)
    const long = `Con el hilo ${cname}${prev === yarn ? '' : ''}, empieza por la ${side}: deja una hebra de ${tail} cm y une el hilo con un punto bajo de pie `
      + `(haz un nudo corredizo en la aguja y teje un punto bajo normal) en el primer punto${edge ? ', por las dos hebras' : ', por la hebra de atrás'}. `
      + (edge > 1 ? `Teje ${edge - 1} punto${edge - 1 === 1 ? '' : 's'} bajo${edge - 1 === 1 ? '' : 's'} más por las dos hebras (borde). ` : '')
      + `Después: ${bodyLong(edge ? list : list.slice(1), below)}. `
      + (edge ? `Termina con ${edge === 1 ? '1 punto bajo' : `${edge} puntos bajos`} por las dos hebras (borde). ` : '')
      + `Corta el hilo dejando una hebra de ${tail} cm. Tendrás ${W} puntos.`
      + (nX ? ` Esta fila tiene ${nX} X.` : '')
    rows.push(makeRow({ id: `m${r + 1}`, label: `F${r + 1}`, count: W, tokens: null, text, long }))
  }

  // Hilo por color: puntos + hebras sueltas + borde final (si se esconde con borde)
  const colorList = used.map((id) => {
    const extraTails = ((tails.get(id) || 0) * tail) / 100
    const m = Math.ceil(yarnMeters(sts.get(id) || 0, gauge) + extraTails)
    return { id, name: nameOf(id), hex: colorById(id).hex, cells: 0, meters: Math.max(1, m) }
  })
  if (finish === 'borde') {
    const perim = 2 * (W / st + h / row) // cm
    const bm = Math.ceil((perim * 2 * 4) / 100) // 2 vueltas de pb
    const c0 = colorList.find((c) => c.id === yarnOfRow(0, colors, bands))
    if (c0) c0.meters += bm
  }
  const meters = colorList.reduce((a, c) => a + c.meters, 0)
  const ends = 2 * h

  const intro = `Mosaico overlay: cada fila se teje con un solo color y por el derecho, empezando siempre por la ${side} (${arrow}). `
    + `Al terminar cada fila se corta el hilo. La fila 1 es la de abajo del gráfico. `
    + `pb = punto bajo por las dos hebras · pbt = punto bajo por la hebra de atrás · X = punto alto por delante, en la hebra delantera del punto de dos filas más abajo (tapa el punto de la fila de en medio). `
    + (edge ? `Los ${edge === 1 ? 'puntos' : `${edge} puntos`} de cada orilla son de borde: se tejen siempre en pb por las dos hebras para sujetar las hebras sueltas.` : '')

  const outro = finish === 'flecos'
    ? `Final: te quedan ${ends} hebras (2 por fila). Anuda de a dos las hebras vecinas cerca del tejido y corta parejo a unos 8 cm para que queden como flecos.`
    : `Final: te quedan ${ends} hebras. Córtalas a unos 3 cm y, en los dos costados, teje 2 vueltas de pb por encima de ellas para esconderlas. En las esquinas haz 3 pb en el mismo punto.`

  const notes = []
  if (fixed.changed) notes.push(`Se arreglaron ${fixed.changed} cuadrito${fixed.changed === 1 ? '' : 's'} que no se podían tejer.`)

  return {
    title: name || 'Mosaico',
    sections: [{ id: 's1', title: 'Instrucciones', intro, rows, outro }],
    chart: {
      type: 'mosaic',
      technique: 'mosaic',
      w: W,
      h,
      edge,
      left: !!left,
      cells: buildLook(grid, w, h, edge, colors, bands, used),
      xs: padXs(xs, w, h, edge),
      colors: used.map((id) => colorById(id).hex),
      rowColors: Array.from({ length: h }, (_, r) => used.indexOf(yarnOfRow(r, colors, bands))),
      rowIds: rows.map((r) => r.id),
    },
    colors: colorList,
    size: `Medida aproximada: ${fmt(W / st)} cm de ancho × ${fmt(h / row)} cm de alto (${W} puntos × ${h} filas), sin contar ${finish === 'flecos' ? 'los flecos' : 'el borde'}.`,
    meters,
    ends,
    fixed: fixed.changed,
    notes,
  }
}

/** Colores (índice en `used`) que se ven en cada cuadrito, con las columnas de borde. */
function buildLook(grid, w, h, edge, colors, bands, used) {
  const W = w + 2 * edge
  const out = new Array(W * h)
  for (let y = 0; y < h; y++) {
    const r = h - 1 - y
    for (let X = 0; X < W; X++) {
      const x = X - edge
      const v = x >= 0 && x < w ? grid[y * w + x] : r % 2
      out[y * W + X] = used.indexOf(lookOf(r, v, h, colors, bands))
    }
  }
  return out
}
function padXs(xs, w, h, edge) {
  const W = w + 2 * edge
  const out = new Uint8Array(W * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * W + x + edge] = xs[y * w + x]
  return out
}
