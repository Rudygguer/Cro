// Generador de figuras para el pixel art:
// - buscar una figura en la biblioteca por palabras (con sinónimos),
// - escribir texto con letras de cuadritos,
// - armar un prompt para pedirle el dibujo a cualquier IA y leer su respuesta.
import { FIGURES } from './figureLibrary.js'
import { YARN_COLORS, MAX_SIDE, MAX_COLORS, encodeCells } from './pixel.js'

export { FIGURES }

export const CATEGORIES = {
  animales: 'Animales',
  comida: 'Comida',
  naturaleza: 'Naturaleza',
  simbolos: 'Símbolos',
  objetos: 'Objetos',
  fiestas: 'Fiestas',
  vehiculos: 'Vehículos',
  personas: 'Personas',
}

// ---------- Búsqueda ----------

/** minúsculas, sin tildes ni signos. (La ñ se conserva.) */
export function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/ñ/g, '~')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/~/g, 'ñ')
    .replace(/[^a-z0-9ñ\s-]/g, ' ')
    .trim()
}
/** Quita el plural: gatos → gato, flores → flor, peces → pez. */
function singular(w) {
  if (w.length > 4 && w.endsWith('ces')) return w.slice(0, -3) + 'z'
  if (w.length > 4 && w.endsWith('es') && !/[aeiou]es$/.test(w)) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s')) return w.slice(0, -1)
  return w
}
/** Diminutivos comunes: gatito → gato, florcita → flor, osito → oso. */
function root(w) {
  return w.replace(/(it|cit|ecit)(o|a)$/, '$2').replace(/(ill)(o|a)$/, '$2')
}
const STOP = new Set(['un', 'una', 'unos', 'unas', 'el', 'la', 'los', 'las', 'de', 'del', 'con', 'y', 'en', 'para', 'mi', 'que', 'muy', 'al', 'a', 'o'])

const keysOf = (w) => {
  const s = singular(w)
  return [...new Set([w, s, root(w), root(s)])]
}

/** Figuras que coinciden con lo que se escribió, de la más parecida a la menos. */
export function searchFigures(query) {
  const words = normalize(query).split(/\s+/).filter((w) => w && !STOP.has(w))
  if (!words.length) return []
  const scored = []
  for (const f of FIGURES) {
    const vocab = [f.name, f.id, ...(f.words || [])].map(normalize)
    const vocabKeys = new Set(vocab.flatMap((v) => v.split(/[\s-]+/)).flatMap(keysOf))
    let score = 0
    for (const w of words) {
      const ks = keysOf(w)
      if (ks.some((k) => vocabKeys.has(k))) score += 3
      else if (w.length >= 3 && vocab.some((v) => v.includes(w) || ks.some((k) => k.length >= 3 && v.startsWith(k)))) score += 1
    }
    if (normalize(f.category) && words.some((w) => normalize(CATEGORIES[f.category] || f.category).startsWith(w))) score += 1
    if (score > 0) scored.push({ f, score })
  }
  return scored.sort((a, b) => b.score - a.score).map((x) => x.f)
}

/** Cuadritos de una figura de la biblioteca, agrandada `scale` veces. */
export function figureDraft(fig, scale = 1) {
  const s = Math.max(1, Math.round(scale))
  const h0 = fig.art.length
  const w0 = fig.art[0].length
  const w = w0 * s
  const h = h0 * s
  const cells = new Array(w * h)
  for (let y = 0; y < h; y++) {
    const row = fig.art[Math.floor(y / s)]
    for (let x = 0; x < w; x++) {
      const ch = row[Math.floor(x / s)]
      cells[y * w + x] = ch === '.' ? 0 : parseInt(ch, 10) || 0
    }
  }
  return { w, h, cells, colors: [...fig.colors], name: fig.name }
}

// ---------- Letras de cuadritos ----------

// Letras de 5 × 7 (algunos signos son más angostos). Filas separadas por "/".
const FONT = {
  A: '.###./#...#/#...#/#####/#...#/#...#/#...#',
  B: '####./#...#/#...#/####./#...#/#...#/####.',
  C: '.###./#...#/#..../#..../#..../#...#/.###.',
  D: '####./#...#/#...#/#...#/#...#/#...#/####.',
  E: '#####/#..../#..../####./#..../#..../#####',
  F: '#####/#..../#..../####./#..../#..../#....',
  G: '.###./#...#/#..../#.###/#...#/#...#/.####',
  H: '#...#/#...#/#...#/#####/#...#/#...#/#...#',
  I: '###/.#./.#./.#./.#./.#./###',
  J: '..###/...#./...#./...#./#..#./#..#./.##..',
  K: '#...#/#..#./#.#../##.../#.#../#..#./#...#',
  L: '#..../#..../#..../#..../#..../#..../#####',
  M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',
  N: '#...#/#...#/##..#/#.#.#/#..##/#...#/#...#',
  Ñ: '.##.#/#.##./#...#/##..#/#.#.#/#..##/#...#',
  O: '.###./#...#/#...#/#...#/#...#/#...#/.###.',
  P: '####./#...#/#...#/####./#..../#..../#....',
  Q: '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',
  R: '####./#...#/#...#/####./#.#../#..#./#...#',
  S: '.####/#..../#..../.###./....#/....#/####.',
  T: '#####/..#../..#../..#../..#../..#../..#..',
  U: '#...#/#...#/#...#/#...#/#...#/#...#/.###.',
  V: '#...#/#...#/#...#/#...#/#...#/.#.#./..#..',
  W: '#...#/#...#/#...#/#.#.#/#.#.#/#.#.#/.#.#.',
  X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
  Y: '#...#/#...#/.#.#./..#../..#../..#../..#..',
  Z: '#####/....#/...#./..#../.#.../#..../#####',
  0: '.###./#...#/#..##/#.#.#/##..#/#...#/.###.',
  1: '.#./##./.#./.#./.#./.#./###',
  2: '.###./#...#/....#/...#./..#../.#.../#####',
  3: '####./....#/....#/.###./....#/....#/####.',
  4: '...#./..##./.#.#./#..#./#####/...#./...#.',
  5: '#####/#..../####./....#/....#/#...#/.###.',
  6: '.###./#..../#..../####./#...#/#...#/.###.',
  7: '#####/....#/...#./..#../.#.../.#.../.#...',
  8: '.###./#...#/#...#/.###./#...#/#...#/.###.',
  9: '.###./#...#/#...#/.####/....#/....#/.###.',
  ' ': '../../../../../../..',
  '!': '#/#/#/#/#/./#',
  '?': '.###./#...#/....#/...#./..#../...../..#..',
  '.': './././././././#',
  ',': '../../../../../.#/#.',
  ':': './#/./././#/.',
  '-': '.../.../.../###/.../.../...',
  '+': '.../.../.#./###/.#./.../...',
  '&': '.##../#..#./#.#../.#.../#.#.#/#..#./.##.#',
  '♥': '.#.#./#####/#####/#####/.###./..#../.....',
  '*': '...../#.#.#/.###./#####/.###./#.#.#/.....',
}
FONT['❤'] = FONT['♥']
FONT['<3'] = FONT['♥']

const glyph = (ch) => {
  const key = ch.toUpperCase()
  const base = FONT[key] ?? FONT[normalize(ch).toUpperCase()] ?? FONT['?']
  return base.split('/')
}

/**
 * Texto en letras de cuadritos. Cada renglón (separado por salto de línea) va centrado.
 * scale agranda cada cuadrito de la letra; margin es el fondo alrededor.
 */
export function textDraft(text, { color = 'negro', background = 'blanco', scale = 1, margin = 1 } = {}) {
  const lines = String(text || '').replace(/<3/g, '♥').split('\n').map((l) => l.trim()).filter(Boolean)
  if (!lines.length) throw new Error('escribe algún texto')
  const s = Math.max(1, Math.round(scale))
  const rendered = lines.map((line) => {
    const glyphs = [...line].map(glyph)
    const width = glyphs.reduce((a, g) => a + g[0].length, 0) + Math.max(0, glyphs.length - 1)
    const rows = Array.from({ length: 7 }, (_, r) => glyphs.map((g) => g[r]).join('.'))
    return { width, rows }
  })
  const inner = Math.max(...rendered.map((r) => r.width))
  const w = (inner + 2 * margin) * s
  const h = (lines.length * 7 + (lines.length - 1) * 2 + 2 * margin) * s
  if (w > MAX_SIDE || h > MAX_SIDE) throw new Error('el texto es demasiado largo')
  const cells = new Array(w * h).fill(0)
  rendered.forEach((r, li) => {
    const ox = margin + Math.floor((inner - r.width) / 2)
    const oy = margin + li * 9
    r.rows.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        if (row[rx] !== '#') continue
        for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) cells[((oy + ry) * s + dy) * w + (ox + rx) * s + dx] = 1
      }
    })
  })
  return { w, h, cells, colors: [background, color], name: lines.join(' ') }
}

// ---------- Pedírselo a una IA ----------

/** Texto para copiar y pegar en cualquier IA (Claude, ChatGPT, Gemini…). */
export function buildPrompt({ description, w = 20, h = 20, maxColors = 5 }) {
  const desc = String(description || '').trim() || 'una figura sencilla'
  const names = YARN_COLORS.map((c) => `${c.name} ${c.hex.toUpperCase()}`).join(', ')
  return `Eres diseñadora de patrones de crochet en pixel art (tapestry y C2C). Dibuja: «${desc}».

Reglas del dibujo:
- Cuadrícula de exactamente ${w} columnas de ancho y ${h} filas de alto.
- Como máximo ${maxColors} colores, contando el fondo. El fondo es el color 0.
- Estilo sencillo y limpio, como un ícono: silueta clara y reconocible, contorno oscuro si ayuda, colores planos, sin degradados ni sombras, sin cuadritos sueltos.
- Deja al menos 1 cuadrito de fondo alrededor de la figura.
- Si te sirve, usa estos colores de hilo: ${names}.

Responde SOLO con este formato, dentro de un bloque de código y sin explicaciones:

COLORES
0 = blanco #FFFFFF
1 = negro #222222
2 = (nombre) #RRGGBB
DIBUJO
(${h} líneas, una por fila, de arriba hacia abajo. Cada línea tiene ${w} caracteres sin espacios y cada carácter es el número del color)

Antes de responder, revisa que haya ${h} líneas y que cada una tenga ${w} caracteres.`
}

const yarnByName = (name) => {
  const n = normalize(name)
  return YARN_COLORS.find((c) => normalize(c.name) === n || c.id === n.replace(/\s+/g, '-'))
}
const DEFAULT_ORDER = ['blanco', 'negro', 'rojo', 'amarillo', 'azul', 'verde', 'rosado', 'naranja', 'morado', 'cafe', 'gris', 'celeste']

/**
 * Lee la respuesta de la IA (o cualquier texto con el mismo formato).
 * Devuelve { w, h, cells, colors, warnings }; si no encuentra el dibujo, lanza un error que se puede mostrar.
 */
export function parseAIResponse(text) {
  const src = String(text || '').replace(/```[a-z]*\n?/gi, '\n').replace(/\r/g, '')
  const lines = src.split('\n')
  const legend = new Map()
  const blocks = []
  let cur = null
  for (const raw of lines) {
    const line = raw.trim()
    const lg = line.match(/^([0-9a-z])\s*[=:–-]\s*(.+)$/i)
    if (lg && /[a-záéíóúñ#]/i.test(lg[2])) {
      const hex = lg[2].match(/#[0-9a-f]{6}\b/i)?.[0]
      const name = lg[2].replace(/#[0-9a-f]{3,6}\b/gi, '').replace(/[()[\]]/g, ' ').trim()
      legend.set(lg[1].toLowerCase(), { hex: hex?.toLowerCase(), name })
      cur = null
      continue
    }
    // Filas: solo símbolos, a veces separados por espacios, comas o barras.
    const compact = line.replace(/[\s,|]+/g, '')
    if (compact.length >= 2 && /^[0-9a-z.]+$/i.test(compact) && !/^(colores|dibujo|fila)/i.test(compact)) {
      if (!cur) blocks.push((cur = []))
      cur.push(compact.toLowerCase().replace(/\./g, '0'))
    } else {
      cur = null
    }
  }
  const grid = blocks.sort((a, b) => b.length - a.length)[0]
  if (!grid || grid.length < 2) throw new Error('no encontré el dibujo. Copia toda la respuesta de la IA, incluyendo las líneas de números.')

  const warnings = []
  const lengths = new Map()
  for (const l of grid) lengths.set(l.length, (lengths.get(l.length) || 0) + 1)
  const w = [...lengths.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0]
  const h = grid.length
  if (w < 2) throw new Error('el dibujo es demasiado angosto')
  if (w > MAX_SIDE || h > MAX_SIDE) throw new Error(`el dibujo pasa de ${MAX_SIDE} cuadritos por lado`)
  if (lengths.size > 1) warnings.push(`Algunas filas no tenían ${w} cuadritos; las emparejé.`)
  const rows = grid.map((l) => (l.length >= w ? l.slice(0, w) : l + l[l.length - 1].repeat(w - l.length)))

  // Símbolos: el fondo primero (el 0, o el más común en el borde).
  const count = new Map()
  for (const r of rows) for (const ch of r) count.set(ch, (count.get(ch) || 0) + 1)
  const edge = new Map()
  const addEdge = (ch) => edge.set(ch, (edge.get(ch) || 0) + 1)
  rows.forEach((r, y) => { addEdge(r[0]); addEdge(r[w - 1]); if (y === 0 || y === h - 1) [...r].forEach(addEdge) })
  const bg = count.has('0') ? '0' : [...edge.entries()].sort((a, b) => b[1] - a[1])[0][0]
  const symbols = [bg, ...[...count.keys()].filter((s) => s !== bg).sort()]
  if (symbols.length > MAX_COLORS) throw new Error(`el dibujo tiene ${symbols.length} colores y el máximo es ${MAX_COLORS}`)

  const colors = []
  let fallback = 0
  for (const s of symbols) {
    const info = legend.get(s)
    const yarn = info?.name && yarnByName(info.name)
    let id = yarn?.id || info?.hex
    if (!id) {
      while (colors.includes(DEFAULT_ORDER[fallback % DEFAULT_ORDER.length]) && fallback < 40) fallback++
      id = DEFAULT_ORDER[fallback++ % DEFAULT_ORDER.length]
      warnings.push(`No sabía qué color era el ${s}; le puse ${id}. Puedes cambiarlo en el editor.`)
    }
    // Dos símbolos con el mismo color: el segundo queda como tono exacto para no perderlo.
    if (colors.includes(id)) id = info?.hex && !colors.includes(info.hex) ? info.hex : `#${(0x100000 + colors.length * 0x1f2f3f).toString(16).slice(-6)}`
    colors.push(id)
  }
  const index = new Map(symbols.map((s, i) => [s, i]))
  const cells = rows.join('').split('').map((ch) => index.get(ch) ?? 0)
  return { w, h, cells, colors, warnings }
}

/** Forma lista para el editor de pixel art (celdas como texto). */
export const toParams = (d) => ({ w: d.w, h: d.h, cells: encodeCells(d.cells), colors: d.colors, name: d.name })
