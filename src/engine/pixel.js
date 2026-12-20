// Pixel art: un dibujo en cuadrícula que se teje en tapestry (filas de punto bajo)
// o en C2C (esquina a esquina, con bloques).
import { perCm, yarnMeters } from './gauge.js'
import { makeRow, fmt } from './builder.js'
import { repeat } from './notation.js'

/** Colores de hilo con nombre (para las instrucciones). */
export const YARN_COLORS = [
  { id: 'blanco', name: 'blanco', hex: '#ffffff' },
  { id: 'negro', name: 'negro', hex: '#222222' },
  { id: 'gris', name: 'gris', hex: '#9e9e9e' },
  { id: 'rojo', name: 'rojo', hex: '#d32f2f' },
  { id: 'vinotinto', name: 'vinotinto', hex: '#7b1e3c' },
  { id: 'rosado', name: 'rosado', hex: '#f48fb1' },
  { id: 'fucsia', name: 'fucsia', hex: '#d81b60' },
  { id: 'naranja', name: 'naranja', hex: '#fb8c00' },
  { id: 'amarillo', name: 'amarillo', hex: '#fdd835' },
  { id: 'verde', name: 'verde', hex: '#43a047' },
  { id: 'verde-oscuro', name: 'verde oscuro', hex: '#1b5e20' },
  { id: 'celeste', name: 'celeste', hex: '#81d4fa' },
  { id: 'azul', name: 'azul', hex: '#1f4e89' },
  { id: 'azul-marino', name: 'azul marino', hex: '#0f2347' },
  { id: 'morado', name: 'morado', hex: '#6a3d9a' },
  { id: 'lila', name: 'lila', hex: '#ce93d8' },
  { id: 'cafe', name: 'café', hex: '#6d4c41' },
  { id: 'beige', name: 'beige', hex: '#e8d5b5' },
  { id: 'piel', name: 'color piel', hex: '#f5c9a6' },
]
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** Hilo con nombre más parecido a un color cualquiera. */
export function nearestYarn(hex) {
  const c = rgbOf(hex)
  let best = YARN_COLORS[0]
  let bd = Infinity
  for (const y of YARN_COLORS) {
    const d = dist(c, rgbOf(y.hex))
    if (d < bd) { bd = d; best = y }
  }
  return best
}
/**
 * Nombre en palabras para un color cualquiera, según su tono, qué tan vivo es y qué tan claro.
 * (Así un café oscuro se llama "café oscuro" y no "vinotinto".)
 */
export function colorName(hex) {
  const [r, g, b] = rgbOf(hex).map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  h *= 60
  if (l > 0.9 && d < 0.1) return 'blanco'
  if (l < 0.1 || (l < 0.16 && d < 0.1)) return 'negro'
  if (s < 0.13 || d < 0.06) return l > 0.75 ? 'gris claro' : l < 0.35 ? 'gris oscuro' : 'gris'
  const tone = (light, base, dark) => (l > 0.78 ? light : l < 0.3 ? dark : base)
  if (h < 12 || h >= 345) {
    if (l < 0.33) return s < 0.5 ? 'café oscuro' : 'vinotinto'
    return l > 0.75 ? 'rosado' : 'rojo'
  }
  if (h < 45) {
    if (l < 0.45 && (s < 0.75 || l < 0.3)) return l < 0.25 ? 'café oscuro' : 'café'
    if (l > 0.78) return s > 0.6 ? 'durazno' : 'beige'
    if (l > 0.65 && s < 0.6) return 'color piel'
    return 'naranja'
  }
  if (h < 68) {
    if (l < 0.35) return 'verde oliva'
    return l > 0.8 && s < 0.6 ? 'crema' : l < 0.45 ? 'mostaza' : 'amarillo'
  }
  if (h < 165) return tone('verde claro', 'verde', 'verde oscuro')
  if (h < 195) return tone('aguamarina', 'turquesa', 'verde petróleo')
  if (h < 250) return l > 0.65 ? 'celeste' : l < 0.25 ? 'azul marino' : 'azul'
  if (h < 290) return tone('lila', 'morado', 'morado oscuro')
  if (h < 345) {
    if (l < 0.36) return 'vinotinto'
    return l > 0.72 ? 'rosado' : 'fucsia'
  }
  return 'color'
}
/** Un color puede ser un hilo de la lista ('azul') o un color de una imagen ('#1a2b3c'). */
export const colorById = (id) => {
  if (typeof id === 'string' && id[0] === '#') return { id, hex: id, name: colorName(id), custom: true }
  return YARN_COLORS.find((c) => c.id === id) || YARN_COLORS[0]
}
/** Nombres sin repetir: si dos colores se parecen al mismo hilo, "azul 1" y "azul 2". */
export function colorNames(colors) {
  const base = colors.map((id) => colorById(id).name)
  const seen = {}
  const total = {}
  for (const n of base) total[n] = (total[n] || 0) + 1
  return base.map((n) => (total[n] > 1 ? `${n} ${(seen[n] = (seen[n] || 0) + 1)}` : n))
}

export const TECHNIQUES = {
  tapestry: { name: 'Tapestry (filas de punto bajo)', short: 'Tapestry' },
  c2c: { name: 'C2C (esquina a esquina)', short: 'C2C' },
}

export const MAX_SIDE = 2000
export const MAX_COLORS = 24

// Las celdas se guardan como texto. Formato simple: un carácter por cuadrito (0-9, a-z).
// Formato comprimido (empieza con "~"): tramos "color:largo" en base 36, separados por comas.
export function encodeCells(arr) {
  const runs = []
  for (let i = 0; i < arr.length;) {
    let j = i + 1
    while (j < arr.length && arr[j] === arr[i]) j++
    runs.push(`${arr[i].toString(36)}:${(j - i).toString(36)}`)
    i = j
  }
  const rle = '~' + runs.join(',')
  return rle.length < arr.length ? rle : Array.from(arr, (v) => v.toString(36)).join('')
}
export function decodeCells(str, n) {
  const out = new Array(n).fill(0)
  if (str && str[0] === '~') {
    let i = 0
    for (const part of str.slice(1).split(',')) {
      const [v, len] = part.split(':').map((x) => parseInt(x, 36))
      for (let k = 0; k < len && i < n; k++) out[i++] = v || 0
    }
    return out
  }
  for (let i = 0; i < Math.min(n, (str || '').length); i++) out[i] = parseInt(str[i], 36) || 0
  return out
}

/** Cuadritos [x, y] de la fila o diagonal i, en el orden en que se tejen. */
export function rowCellsOf(chart, i) {
  const { w, h } = chart
  if (chart.technique !== 'c2c') {
    const y = h - 1 - i
    const rtl = chart.technique === 'mosaic' ? !chart.left : i % 2 === 0
    return Array.from({ length: w }, (_, k) => [rtl ? w - 1 - k : k, y])
  }
  const list = []
  for (let x = Math.max(0, w - 1 - i); x <= w - 1; x++) {
    const y = h - 1 - (i - (w - 1 - x))
    if (y >= 0 && y < h) list.push([x, y])
  }
  return i % 2 === 0 ? list : list.reverse()
}
/** Fila o diagonal a la que pertenece un cuadrito. */
export const rowOfCell = (chart, x, y) => (chart.technique !== 'c2c' ? chart.h - 1 - y : (chart.w - 1 - x) + (chart.h - 1 - y))

/** Dibujos de ejemplo (# = color 1, + = color 2, . = fondo). */
export const EXAMPLES = {
  corazon: {
    name: 'Corazón', colors: ['blanco', 'vinotinto', 'rosado'],
    art: [
      '.............',
      '...##...##...',
      '..#++#.#..#..',
      '.#+++##....#.',
      '.#++#......#.',
      '.#.........#.',
      '..#.......#..',
      '...#.....#...',
      '....#...#....',
      '.....#.#.....',
      '......#......',
      '.............',
    ],
  },
  estrella: {
    name: 'Estrella', colors: ['blanco', 'amarillo', 'naranja'],
    art: [
      '.............',
      '......#......',
      '.....###.....',
      '.....###.....',
      '#############',
      '.###########.',
      '..#########..',
      '...#######...',
      '...###+###...',
      '..###...###..',
      '..##.....##..',
      '.#.........#.',
      '.............',
    ],
  },
  carita: {
    name: 'Carita feliz', colors: ['blanco', 'amarillo', 'negro'],
    art: [
      '....#####....',
      '..#########..',
      '.###########.',
      '.##+#####+##.',
      '####+###+####',
      '#############',
      '#############',
      '##+#######+##',
      '.##+#####+##.',
      '.###+++++###.',
      '..#########..',
      '....#####....',
    ],
  },
  ancla: {
    name: 'Ancla', colors: ['blanco', 'azul'],
    art: [
      '......#......',
      '.....#.#.....',
      '......#......',
      '....#####....',
      '......#......',
      '......#......',
      '......#......',
      '.#....#....#.',
      '.##...#...##.',
      '..##..#..##..',
      '...#######...',
      '.....###.....',
    ],
  },
}

export function exampleDraft(id) {
  const ex = EXAMPLES[id]
  const h = ex.art.length
  const w = ex.art[0].length
  const cells = ex.art.join('').split('').map((c) => (c === '#' ? 1 : c === '+' ? 2 : 0))
  return { w, h, cells: encodeCells(cells), colors: [...ex.colors] }
}

export const PIXEL_DEFAULT = { ...exampleDraft('corazon'), technique: 'tapestry', name: 'Mi dibujo' }

/** Grupos de colores seguidos: [{ c, n }]. */
function runs(list) {
  const out = []
  for (const c of list) {
    const last = out[out.length - 1]
    if (last && last.c === c) last.n++
    else out.push({ c, n: 1 })
  }
  return out
}

const runText = (rs, names) => rs.map((r) => `${r.n} ${names[r.c]}`).join(', ')
const runLong = (rs, names, unit) =>
  rs.map((r, i) => `${i === 0 ? '' : `cambia a ${names[r.c]} y teje `}${r.n} ${r.n === 1 ? unit[0] : unit[1]}${i === 0 ? ` en ${names[r.c]}` : ''}`).join(', ')

/** Medidas, filas e hilo de un dibujo. */
export function pixelPattern({ w, h, cells, colors, technique = 'tapestry', name, gauge }) {
  w = Math.round(Number(w))
  h = Math.round(Number(h))
  if (!(w >= 2 && h >= 2 && w <= MAX_SIDE && h <= MAX_SIDE)) throw new Error(`el dibujo tiene que medir entre 2 y ${MAX_SIDE} cuadritos por lado`)
  const grid = decodeCells(cells || '', w * h).map((v) => (v < colors.length ? v : 0))
  const at = (x, y) => grid[y * w + x]
  const names = colorNames(colors)
  const { st, row } = perCm(gauge)
  const c2c = technique === 'c2c'
  const used = new Map()
  for (const v of grid) used.set(v, (used.get(v) || 0) + 1)

  const rows = []
  let sizeText
  const carry = new Map() // en tapestry, los colores se llevan escondidos a lo largo de la fila

  if (!c2c) {
    for (let i = 0; i < h; i++) {
      const y = h - 1 - i
      const rtl = i % 2 === 0 // filas impares: de derecha a izquierda
      const order = Array.from({ length: w }, (_, k) => (rtl ? w - 1 - k : k))
      const list = order.map((x) => at(x, y))
      const rs = runs(list)
      for (const c of new Set(list)) carry.set(c, (carry.get(c) || 0) + 1)
      const one = rs.length === 1
      const arrow = rtl ? '←' : '→'
      const start = i === 0 ? 'Empezando en la 2ª cad desde la aguja: ' : '1 cad, gira. '
      rows.push(makeRow({
        id: `f${i + 1}`,
        label: `F${i + 1}`,
        count: w,
        tokens: repeat('sc', w),
        text: one ? `${start}${w} pb en ${names[rs[0].c]} (${w})` : `${start}${arrow} ${runText(rs, names)} (${w})`,
        long: `${i === 0 ? 'Empieza en la segunda cadeneta contando desde la aguja. ' : 'Haz 1 cadeneta y da la vuelta al tejido. '}`
          + `Lee esta fila del gráfico de ${rtl ? 'derecha a izquierda' : 'izquierda a derecha'}: `
          + `${runLong(rs, names, ['punto bajo', 'puntos bajos'])}. `
          + (one ? '' : 'Lleva los otros colores escondidos dentro de los puntos. ')
          + `Tendrás ${w} puntos.`,
      }))
    }
    sizeText = `Medida aproximada: ${fmt(w / st)} cm de ancho × ${fmt(h / row)} cm de alto (${w} × ${h} puntos).`
  } else {
    // Diagonales desde la esquina de abajo a la derecha.
    const D = w + h - 1
    for (let k = 0; k < D; k++) {
      const list = []
      // del extremo de abajo/izquierda al de arriba/derecha
      for (let x = Math.max(0, w - 1 - k); x <= w - 1; x++) {
        const y = h - 1 - (k - (w - 1 - x))
        if (y >= 0 && y < h) list.push([x, y])
      }
      const order = k % 2 === 0 ? list : [...list].reverse()
      const vals = order.map(([x, y]) => at(x, y))
      const rs = runs(vals)
      const n = vals.length
      let how
      if (k === 0) how = ''
      else {
        const left = k <= w - 1 ? 'aumenta' : 'disminuye'
        const top = k <= h - 1 ? 'aumenta' : 'disminuye'
        how = left === top ? `${left} en los dos lados` : `${left} abajo y ${top} a la derecha`
      }
      const arrow = k % 2 === 0 ? '↗' : '↙'
      rows.push(makeRow({
        id: `d${k + 1}`,
        label: `D${k + 1}`,
        count: n,
        tokens: null,
        text: k === 0
          ? `1 bloque en ${names[vals[0]]} (1)`
          : `${how}: ${rs.length === 1 ? `${n} en ${names[rs[0].c]}` : `${arrow} ${runText(rs, names)}`} (${n})`,
        long: k === 0
          ? `Haz 6 cadenetas en ${names[vals[0]]} y teje 1 punto alto en la 4ª cadeneta desde la aguja y 1 punto alto en cada una de las 2 siguientes. Es el primer bloque.`
          : `Esta diagonal tiene ${n} bloques (${how}). Teje ${runLong(rs, names, ['bloque', 'bloques'])}. Cada bloque son 3 cad y 3 puntos altos en el espacio de cadenetas del bloque de la diagonal anterior. ${how.includes('aumenta') ? 'Para aumentar, empieza la diagonal con 6 cad y haz el primer bloque en ellas. ' : ''}${how.includes('disminuye') ? 'Para disminuir al empezar, haz pd por los 3 puntos del bloque del borde hasta su espacio de cadenetas; para disminuir al terminar, no hagas bloque en el último espacio y gira.' : ''}`.trim(),
      }))
    }
    const block = 3.6 / st
    sizeText = `Medida aproximada: ${fmt(w * block)} cm de ancho × ${fmt(h * block)} cm de alto (${w} × ${h} bloques).`
  }

  // Hilo por color
  const colorList = []
  for (const [c, n] of [...used.entries()].sort((a, b) => b[1] - a[1])) {
    let m
    if (c2c) m = yarnMeters(n * 7.5, gauge)
    else m = Math.ceil(yarnMeters(n, gauge) + ((carry.get(c) || 0) * w) / st / 100 * 1.2)
    colorList.push({ id: colors[c], name: names[c], hex: colorById(colors[c]).hex, cells: n, meters: Math.max(1, m) })
  }
  const meters = colorList.reduce((a, c) => a + c.meters, 0)

  const intro = c2c
    ? 'C2C (esquina a esquina): cada cuadrito del dibujo es un bloque de 3 puntos altos. Se teje en diagonales, empezando por la esquina de abajo a la derecha. Primero aumentas un bloque en cada diagonal y, al llegar a los bordes, disminuyes. Al cambiar de color, haz la última lazada del bloque anterior con el color nuevo.'
    : `Tapestry: cada cuadrito del dibujo es un punto bajo. Teje una cadeneta de ${w + 1} puntos con el color de la primera fila. La fila 1 es la de abajo del dibujo y se lee de derecha a izquierda; la fila 2, de izquierda a derecha, y así se van alternando. Para cambiar de color, haz la última lazada del punto anterior con el color nuevo, y lleva los otros colores escondidos dentro de los puntos.`

  return {
    title: name || 'Pixel art',
    sections: [{
      id: 's1',
      title: 'Instrucciones',
      intro,
      rows,
      outro: c2c
        ? 'Final: corta las hebras y escóndelas. Si quieres un borde parejo, teje una vuelta de pb alrededor de todo.'
        : 'Final: corta las hebras y escóndelas. Un borde de 1 o 2 vueltas de pb alrededor lo deja más bonito.',
    }],
    chart: { type: 'pixel', w, h, cells: grid, colors: colors.map((id) => colorById(id).hex), technique: c2c ? 'c2c' : 'tapestry', rowIds: rows.map((r) => r.id) },
    colors: colorList,
    size: sizeText,
    meters,
  }
}

/** Distancia entre dos colores (más peso al verde, como el ojo). */
function dist(a, b) {
  const rm = (a[0] + b[0]) / 2
  const dr = a[0] - b[0]
  const dg = a[1] - b[1]
  const db = a[2] - b[2]
  return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/**
 * Convierte píxeles RGBA (w × h) en un dibujo con como mucho `maxColors` colores de hilo.
 * Devuelve { cells, colors }.
 */
export function quantize(data, w, h, maxColors = 4, whiteBackground = true) {
  const pal = YARN_COLORS.map((c) => rgb(c.hex))
  const nearest = (p, allowed) => {
    let best = allowed[0]
    let bd = Infinity
    for (const i of allowed) {
      const d = dist(p, pal[i])
      if (d < bd) { bd = d; best = i }
    }
    return best
  }
  const all = YARN_COLORS.map((_, i) => i)
  const px = []
  const freq = new Map()
  for (let i = 0; i < w * h; i++) {
    const a = data[4 * i + 3] / 255
    // Lo transparente se vuelve blanco.
    const p = [0, 1, 2].map((k) => Math.round(data[4 * i + k] * a + 255 * (1 - a)))
    px.push(p)
    const c = nearest(p, all)
    freq.set(c, (freq.get(c) || 0) + 1)
  }
  let keep = [...freq.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c)
  if (whiteBackground) keep = [0, ...keep.filter((c) => c !== 0)]
  keep = keep.slice(0, Math.max(1, maxColors))
  const idx = px.map((p) => keep.indexOf(nearest(p, keep)))
  return { cells: encodeCells(idx), colors: keep.map((i) => YARN_COLORS[i].id) }
}
