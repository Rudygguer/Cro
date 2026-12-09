// Figuras planas.
import { perCm, yarnMeters } from './gauge.js'
import { makeRow, tokenRow, roundsFromCounts, fmt } from './builder.js'
import { tok, repeat, plainShort, plainLong, sumProduced, distribute } from './notation.js'

const closeRound = 'Al final de cada vuelta, haz 1 punto deslizado en el primer punto para cerrarla.'

function done(title, sections, chart, size, totalStitches, gauge, extra = {}) {
  return { title, sections, chart, size, meters: yarnMeters(totalStitches, gauge), ...extra }
}

const total = (rows) => rows.reduce((n, r) => n + (r.count || 0), 0)

const POLY_NAMES = { 5: 'Pentágono plano', 6: 'Hexágono plano', 8: 'Octágono plano' }

/** Círculo plano (o hexágono si no se alternan los aumentos). */
export function circle({ diameter, gauge, hexagon = false, sides = 6 }) {
  const { st, row } = perCm(gauge)
  const rounds = Math.max(2, Math.round((diameter / 2) * row))
  const n = hexagon ? sides : 6
  const counts = Array.from({ length: rounds }, (_, i) => n * (i + 1))
  const rows = roundsFromCounts(counts, { stagger: !hexagon })
  const width = counts[counts.length - 1] / (Math.PI * st)
  const realD = Math.max(width, (2 * rounds) / row)
  return done(
    hexagon ? POLY_NAMES[n] : 'Círculo plano',
    [{
      id: 's1',
      title: 'Instrucciones',
      intro: hexagon
        ? `Los aumentos van siempre en el mismo sitio, así se forman las ${n} esquinas.${n < 6 ? ' Si la pieza se curva un poco hacia arriba, tejer un poco más flojo lo arregla.' : ''}${n > 6 ? ' Si los bordes se ondulan, teje un poco más apretado.' : ''}`
        : 'Los aumentos se alternan de sitio en cada vuelta para que el círculo quede redondo.',
      rows,
      outro: 'Final: haz 1 punto deslizado, corta la hebra y escóndela (o déjala larga si vas a coser la pieza).',
    }],
    { type: 'radial', rowIds: rows.map((r) => r.id), rounds: rows.map((r) => r.tokens), polygon: hexagon ? n : 0 },
    `Medida aproximada: ${fmt(realD)} cm de ancho.`,
    total(rows),
    gauge,
  )
}

/** Óvalo plano que se teje alrededor de una cadeneta. */
export function oval({ length, width, gauge }) {
  const { st, row } = perCm(gauge)
  const rounds = Math.max(1, Math.round((width / 2) * row))
  const side = Math.max(1, Math.round((length - width) * st))
  const L = side + 2
  const rows = []
  const chartRounds = []
  // Vuelta 1
  const r1 = [tok('sc', { seg: 'A1' }), ...repeat('sc', side, { seg: 'S1' }), tok('sc3', { seg: 'B' }), ...repeat('sc', side, { seg: 'S2' }), tok('inc', { seg: 'A2' })]
  rows.push(makeRow({
    id: 'r1',
    label: 'V1',
    tokens: r1,
    count: sumProduced(r1),
    text: `Empezando en la 2ª cad desde la aguja: ${side + 1} pb, 3 pb en la última cad. Por el otro lado de la cadeneta: ${side} pb, 2 pb en la misma cad del primer punto (${sumProduced(r1)})`,
    long: `Empieza en la segunda cadeneta contando desde la aguja. Haz ${side + 1} puntos bajos a lo largo de la cadeneta. En la última cadeneta haz 3 puntos bajos (así das la vuelta a la punta). Sigue por el otro lado de la cadeneta con ${side} puntos bajos y termina con 2 puntos bajos en la cadeneta donde hiciste el primer punto. Al terminar tendrás ${sumProduced(r1)} puntos.`,
  }))
  chartRounds.push(r1)
  for (let r = 2; r <= rounds; r++) {
    const grp = (seg) => [...repeat('sc', r - 2, { seg }), tok('inc', { seg })]
    const rep = (n, seg) => Array.from({ length: n }, () => grp(seg)).flat()
    const tokens = [...grp('A1'), ...repeat('sc', side, { seg: 'S1' }), ...rep(3, 'B'), ...repeat('sc', side, { seg: 'S2' }), ...rep(2, 'A2')]
    const single = r === 2
    const g = plainShort(grp())
    const gl = plainLong(grp())
    const times = (n) => (single ? `${n} aum` : `(${g}) x${n}`)
    const timesLong = (n) => (single ? `${n} aumentos` : `repite ${n} veces: ${gl}`)
    const count = sumProduced(tokens)
    rows.push(makeRow({
      id: `r${r}`,
      label: `V${r}`,
      tokens,
      count,
      text: `${g}, ${side} pb, ${times(3)}, ${side} pb, ${times(2)} (${count})`,
      long: `Haz ${gl}. Sigue por el lado recto con ${side} puntos bajos. En la punta, ${timesLong(3)}. Por el otro lado recto haz ${side} puntos bajos y termina con ${single ? '2 aumentos' : `2 veces: ${gl}`}. Al terminar tendrás ${count} puntos.`,
    }))
    chartRounds.push(tokens)
  }
  const realL = (side + 1) / st + (2 * rounds) / row
  return done(
    'Óvalo plano',
    [{
      id: 's1',
      title: 'Instrucciones',
      intro: `Teje una cadeneta de ${L + 1} puntos (cad ${L + 1}). Se teje alrededor de la cadeneta, por un lado y luego por el otro. Puedes tejer en espiral o cerrar cada vuelta con 1 punto deslizado.`,
      rows,
      outro: 'Final: haz 1 punto deslizado, corta la hebra y escóndela (o déjala larga para coser).',
    }],
    { type: 'oval', rowIds: rows.map((r) => r.id), rounds: chartRounds, side },
    `Medida aproximada: ${fmt(realL)} cm de largo × ${fmt((2 * rounds) / row)} cm de ancho.`,
    total(rows),
    gauge,
  )
}

/** Cuadrado tejido en vueltas desde el centro (3 pb en cada esquina). */
export function squareRounds({ size, gauge }) {
  const { st } = perCm(gauge)
  const rounds = Math.max(2, Math.round((size * st) / 2))
  const rows = [makeRow({
    id: 'r1',
    label: 'V1',
    count: 8,
    tokens: repeat('sc', 8),
    text: '8 pb en un anillo mágico (8)',
    long: 'Haz un anillo mágico y teje dentro 8 puntos bajos. Tira de la hebra para cerrarlo. Marca con un marcador los puntos 2, 4, 6 y 8: serán las esquinas.',
  })]
  for (let r = 2; r <= rounds; r++) {
    const S = 2 * r - 3
    const a = r - 1
    const tokens = [...repeat('sc', a), tok('sc3')]
    for (let k = 0; k < 3; k++) tokens.push(...repeat('sc', S), tok('sc3'))
    tokens.push(...repeat('sc', S - a))
    const count = sumProduced(tokens)
    rows.push(makeRow({
      id: `r${r}`,
      label: `V${r}`,
      tokens,
      count,
      text: `${a} pb, 3 pb en la esquina, (${S} pb, 3 pb en la esquina) x3${S - a ? `, ${S - a} pb` : ''} (${count})`,
      long: `Haz ${a === 1 ? '1 punto bajo' : `${a} puntos bajos`} y en el punto de la esquina haz 3 puntos bajos. Luego repite 3 veces: ${S} puntos bajos y 3 puntos bajos en la esquina.${S - a ? ` Termina con ${S - a} puntos bajos.` : ''} Mueve el marcador al punto del medio de cada esquina. Al terminar tendrás ${count} puntos.`,
    }))
  }
  return done(
    'Cuadrado en vueltas',
    [{
      id: 's1',
      title: 'Instrucciones',
      intro: `Se teje desde el centro hacia afuera. ${closeRound} Usa marcadores en las esquinas para no perderte.`,
      rows,
      outro: 'Final: corta la hebra y escóndela, o déjala larga para coser.',
    }],
    { type: 'square', rowIds: rows.map((r) => r.id), rounds: rows.map((r) => r.tokens) },
    `Medida aproximada: ${fmt((2 * rounds) / st)} cm de lado.`,
    total(rows),
    gauge,
  )
}

function rowsChart(rows, foundation) {
  return { type: 'rows', rowIds: rows.map((r) => r.id), rows: rows.map((r) => r.tokens), foundation }
}

/** Rectángulo (o cuadrado) tejido en filas de ida y vuelta. */
export function rectangle({ width, height, gauge, title = 'Rectángulo en filas' }) {
  const { st, row } = perCm(gauge)
  const w = Math.max(2, Math.round(width * st))
  const h = Math.max(1, Math.round(height * row))
  const rows = []
  for (let i = 1; i <= h; i++) {
    const tokens = repeat('sc', w)
    rows.push(makeRow({
      id: `f${i}`,
      label: `F${i}`,
      tokens,
      count: w,
      text: i === 1 ? `Empezando en la 2ª cad desde la aguja: 1 pb en cada cad (${w})` : `1 cad, gira. 1 pb en cada punto (${w})`,
      long: i === 1
        ? `Empieza en la segunda cadeneta contando desde la aguja y haz 1 punto bajo en cada cadeneta. Tendrás ${w} puntos.`
        : `Haz 1 cadeneta (no cuenta como punto), da la vuelta al tejido y haz 1 punto bajo en cada punto. Tendrás ${w} puntos.`,
    }))
  }
  return done(
    title,
    [{
      id: 's1',
      title: 'Instrucciones',
      intro: `Teje una cadeneta de ${w + 1} puntos (cad ${w + 1}). Se teje en filas de ida y vuelta.`,
      rows,
      outro: 'Final: corta la hebra y escóndela, o déjala larga para coser.',
    }],
    rowsChart(rows, w),
    `Medida aproximada: ${fmt(w / st)} cm de ancho × ${fmt(h / row)} cm de alto.`,
    w * h,
    gauge,
  )
}

/** Triángulo en filas: empieza en la punta y va aumentando hacia la base. */
export function triangle({ base, height, gauge }) {
  const { st, row } = perCm(gauge)
  const b = Math.max(3, Math.round(base * st))
  const h = Math.max(2, Math.round(height * row))
  const rows = []
  let prev = 2
  rows.push(makeRow({
    id: 'f1', label: 'F1', count: 2, tokens: repeat('sc', 2),
    text: 'Cad 3. Empezando en la 2ª cad desde la aguja: 2 pb (2)',
    long: 'Teje 3 cadenetas. Empieza en la segunda cadeneta contando desde la aguja y haz 1 punto bajo en cada una. Tendrás 2 puntos.',
  }))
  for (let i = 2; i <= h; i++) {
    const target = Math.round(2 + ((b - 2) * (i - 1)) / (h - 1))
    const d = Math.min(2, Math.max(0, target - prev))
    let tokens
    if (d === 2) tokens = prev === 1 ? [tok('sc3')] : [tok('inc'), ...repeat('sc', prev - 2), tok('inc')]
    // Al empezar la fila: como cada fila va en sentido contrario, los aumentos quedan en un borde y luego en el otro.
    else if (d === 1) tokens = [tok('inc'), ...repeat('sc', prev - 1)]
    else tokens = repeat('sc', prev)
    const count = sumProduced(tokens)
    rows.push(makeRow({
      id: `f${i}`,
      label: `F${i}`,
      tokens,
      count,
      text: `1 cad, gira. ${d === 0 ? `1 pb en cada punto (${count})` : `${plainShort(tokens)} (${count})`}`,
      long: `Haz 1 cadeneta y da la vuelta al tejido. ${d === 0 ? 'Haz 1 punto bajo en cada punto.' : `Haz ${plainLong(tokens)}.`} Tendrás ${count} puntos.`,
    }))
    prev = count
  }
  return done(
    'Triángulo en filas',
    [{ id: 's1', title: 'Instrucciones', intro: 'Se empieza por la punta y se va ensanchando con aumentos en los bordes.', rows, outro: 'Final: corta la hebra y escóndela, o déjala larga para coser.' }],
    rowsChart(rows, 0),
    `Medida aproximada: ${fmt(prev / st)} cm de base × ${fmt(h / row)} cm de alto.`,
    total(rows),
    gauge,
  )
}

/**
 * Fila de ida y vuelta que pasa de `prev` a `target` puntos cambiando los bordes:
 * aumentos o disminuciones al principio (y al final si hacen falta 2).
 * Como cada fila va en sentido contrario, los cambios se reparten entre los dos bordes.
 */
export function edgeRow(prev, target) {
  const d = target - prev
  if (d >= 2) return prev === 1 ? [tok('sc3')] : [tok('inc'), ...repeat('sc', prev - 2), tok('inc')]
  if (d === 1) return [tok('inc'), ...repeat('sc', prev - 1)]
  if (d <= -2 && prev >= 4) return [tok('dec'), ...repeat('sc', prev - 4), tok('dec')]
  if (d <= -1 && prev >= 2) return [tok('dec'), ...repeat('sc', prev - 2)]
  return repeat('sc', prev)
}

/** Filas a partir de los anchos deseados (el primero lo da `first`). */
export function rowsFromWidths(widths, first, prefix = 'f') {
  const rows = [makeRow({ id: `${prefix}1`, label: 'F1', ...first })]
  let prev = first.count
  for (let i = 1; i < widths.length; i++) {
    const tokens = edgeRow(prev, widths[i])
    const count = sumProduced(tokens)
    const plain = tokens.every((t) => t.k === 'sc')
    rows.push(makeRow({
      id: `${prefix}${i + 1}`,
      label: `F${i + 1}`,
      tokens,
      count,
      text: `1 cad, gira. ${plain ? `1 pb en cada punto (${count})` : `${plainShort(tokens)} (${count})`}`,
      long: `Haz 1 cadeneta y da la vuelta al tejido. ${plain ? 'Haz 1 punto bajo en cada punto.' : `Haz ${plainLong(tokens)}.`} Tendrás ${count} puntos.`,
    }))
    prev = count
  }
  return rows
}

export const tipStart = () => ({
  count: 2,
  tokens: repeat('sc', 2),
  text: 'Cad 3. Empezando en la 2ª cad desde la aguja: 2 pb (2)',
  long: 'Teje 3 cadenetas. Empieza en la segunda cadeneta contando desde la aguja y haz 1 punto bajo en cada una. Tendrás 2 puntos.',
})

/** Hoja o pétalo plano, tejido en filas desde la base hasta la punta. */
export function leaf({ length, width, gauge, kind = 'hoja' }) {
  const { st, row } = perCm(gauge)
  const n = Math.max(4, Math.round(length * row))
  const W = Math.max(3, width * st)
  const widths = []
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    let f
    if (kind === 'petalo') f = t < 0.6 ? Math.pow(Math.sin((Math.PI / 2) * (t / 0.6)), 0.7) : Math.sqrt(Math.max(0, 1 - ((t - 0.6) / 0.42) ** 2))
    else f = Math.pow(Math.sin(Math.PI * t), 0.85)
    widths.push(Math.max(1, Math.round(W * f)))
  }
  const rows = rowsFromWidths(widths, tipStart())
  const max = Math.max(...rows.map((r) => r.count))
  const isPetal = kind === 'petalo'
  return done(
    isPetal ? 'Pétalo' : 'Hoja',
    [{
      id: 's1',
      title: 'Instrucciones',
      intro: isPetal
        ? 'Se empieza por la base del pétalo, se ensancha y termina redondeado.'
        : 'Se empieza por una punta, se ensancha en el medio y se cierra en la otra punta.',
      rows,
      outro: isPetal
        ? 'Final: corta la hebra dejando unos 20 cm para coser el pétalo a la flor.'
        : 'Final: si quieres un tallo, haz 6 cad, vuelve con 5 pd por las cadenetas y une a la hoja. Corta la hebra y escóndela.',
    }],
    rowsChart(rows, 0),
    `Medida aproximada: ${fmt(max / st)} cm de ancho × ${fmt(n / row)} cm de largo.`,
    total(rows),
    gauge,
  )
}

/** Estrella plana (o flor): centro en vueltas y cada punta o pétalo en filas. */
export function star({ points, diameter, gauge, tip = 'punta' }) {
  const { row } = perCm(gauge)
  const R = diameter / 2
  const centerRounds = Math.max(2, Math.round(R * 0.45 * row))
  // Cerca de 6 aumentos por vuelta para que quede plano, en múltiplos del número de puntas.
  const counts = [points]
  for (let i = 2; i <= centerRounds; i++) {
    const prev = counts[i - 2]
    counts.push(Math.min(prev * 2, Math.max(prev + points, points * Math.round((6 * i) / points))))
  }
  const center = roundsFromCounts(counts, { prefix: 'c' })
  center[0].text = `${points} pb en un anillo mágico (${points})`
  center[0].long = `Haz un anillo mágico y teje dentro ${points} puntos bajos. Tira de la hebra para cerrarlo.`
  const w = counts[counts.length - 1] / points
  const pointRows = Math.max(2, Math.round((R - centerRounds / row) * row))
  const flower = tip === 'petalo'
  const widths = []
  for (let i = 1; i <= pointRows; i++) {
    const t = (i - 1) / Math.max(1, pointRows - 1)
    if (flower) {
      const f = (1 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.3))) * Math.sqrt(Math.max(0, 1 - t ** 3))
      widths.push(Math.max(1, Math.round(w * f)))
    } else {
      widths.push(Math.max(1, Math.round(w - (w - 1) * t)))
    }
  }
  const rows = rowsFromWidths(widths, {
    count: w,
    tokens: repeat('sc', w),
    text: `1 pb en cada uno de los siguientes ${w} puntos (${w})`,
    long: `Haz 1 punto bajo en cada uno de los siguientes ${w} puntos del centro. Tendrás ${w} puntos.`,
  }, 'p')
  const all = [...center, ...rows]
  return done(
    flower ? `Flor de ${points} pétalos` : `Estrella de ${points} puntas`,
    [
      { id: 's1', title: 'Centro', intro: closeRound, rows: center, outro: `No cortes la hebra: sigue con ${flower ? 'el primer pétalo' : 'la primera punta'}.` },
      {
        id: 's2',
        title: flower ? `Pétalos (repite ${points} veces)` : `Puntas (repite ${points} veces)`,
        repeat: points,
        intro: `Cada ${flower ? 'pétalo' : 'punta'} se teje en filas sobre ${w} puntos del centro.${flower ? ' El centro queda más bonito en otro color.' : ''}`,
        rows,
        outro: `Corta la hebra y escóndela. Para ${flower ? 'el siguiente pétalo' : 'la siguiente punta'}, une el hilo en el siguiente punto libre del centro y repite estas filas. Haz ${points} en total.`,
      },
    ],
    { type: 'star', points, rowIds: all.map((r) => r.id), center: center.map((r) => r.tokens), pointRows: rows.map((r) => r.tokens), centerIds: center.map((r) => r.id), pointIds: rows.map((r) => r.id) },
    `Medida aproximada: ${fmt((2 * centerRounds + 2 * pointRows) / row)} cm de ${flower ? 'diámetro' : 'punta a punta'}.`,
    total(center) + total(rows) * points,
    gauge,
  )
}


/** Medio círculo tejido en filas de ida y vuelta desde el centro. */
export function semicircle({ diameter, gauge }) {
  const { st, row } = perCm(gauge)
  const n = Math.max(2, Math.round((diameter / 2) * row))
  const rows = [makeRow({
    id: 'f1', label: 'F1', count: 3, tokens: repeat('sc', 3),
    text: 'Anillo mágico, 1 cad y 3 pb dentro del anillo. No lo cierres del todo (3)',
    long: 'Haz un anillo mágico, 1 cadeneta y teje dentro 3 puntos bajos. Tira de la hebra suelta para cerrarlo, pero no unas el último punto con el primero: se teje en filas, no en vueltas. Tendrás 3 puntos.',
  })]
  let prev = 3
  for (let i = 2; i <= n; i++) {
    const tokens = distribute(prev, prev + 3, i % 2 ? 0.5 : 0)
    const count = sumProduced(tokens)
    rows.push(makeRow({
      id: `f${i}`, label: `F${i}`, tokens, count,
      text: `1 cad, gira. ${plainShort(tokens)} (${count})`,
      long: `Haz 1 cadeneta y da la vuelta al tejido. Haz ${plainLong(tokens)}. Tendrás ${count} puntos.`,
    }))
    prev = count
  }
  return done(
    'Medio círculo',
    [{ id: 's1', title: 'Instrucciones', intro: 'Es como un círculo pero con la mitad de aumentos, tejido en filas de ida y vuelta.', rows, outro: 'Final: corta la hebra y escóndela, o déjala larga para coser.' }],
    { type: 'radial', half: true, rowIds: rows.map((r) => r.id), rounds: rows.map((r) => r.tokens) },
    `Medida aproximada: ${fmt(Math.max(prev / (Math.PI * st) * 2, (2 * n) / row))} cm de ancho × ${fmt(n / row)} cm de alto.`,
    total(rows),
    gauge,
  )
}

/** Aro plano (anillo con agujero en el medio), tejido en vueltas sobre una cadeneta cerrada. */
export function flatRing({ diameter, hole, gauge }) {
  const { st, row } = perCm(gauge)
  const start = Math.max(6, Math.round((Math.PI * hole * st) / 6) * 6)
  const rounds = Math.max(1, Math.round(((diameter - hole) / 2) * row))
  const counts = Array.from({ length: rounds }, (_, i) => start + 6 * i)
  const rows = [makeRow({
    id: 'r1', label: 'V1', count: start, tokens: repeat('sc', start),
    text: `Cad ${start}, únela con 1 pd a la primera formando un aro. 1 pb en cada cad (${start})`,
    long: `Teje ${start} cadenetas y únelas con un punto deslizado a la primera, sin torcerla. Haz 1 punto bajo en cada cadeneta. Tendrás ${start} puntos.`,
  })]
  for (let i = 1; i < counts.length; i++) {
    rows.push(tokenRow({ id: `r${i + 1}`, label: `V${i + 1}`, tokens: distribute(counts[i - 1], counts[i], i % 2 ? 0.5 : 0) }))
  }
  return done(
    'Aro plano',
    [{ id: 's1', title: 'Instrucciones', intro: closeRound, rows, outro: 'Final: haz 1 punto deslizado, corta la hebra y escóndela.' }],
    { type: 'radial', inner: Math.max(1, Math.round(hole * row / 2)), rowIds: rows.map((r) => r.id), rounds: rows.map((r) => r.tokens) },
    `Medida aproximada: ${fmt(counts[counts.length - 1] / (Math.PI * st))} cm por fuera, con un agujero de ${fmt(start / (Math.PI * st))} cm.`,
    total(rows),
    gauge,
  )
}

/** Rombo: crece desde una punta hasta el medio y vuelve a cerrarse. */
export function rhombus({ width, height, gauge }) {
  const { st, row } = perCm(gauge)
  const n = Math.max(4, Math.round(height * row))
  const W = Math.max(3, Math.round(width * st))
  const widths = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1)
    return Math.max(2, Math.round(2 + (W - 2) * (1 - Math.abs(2 * t - 1))))
  })
  const rows = rowsFromWidths(widths, tipStart())
  return done(
    'Rombo',
    [{ id: 's1', title: 'Instrucciones', intro: 'Se empieza por una punta, se aumenta hasta el medio y luego se disminuye hasta la otra punta.', rows, outro: 'Final: corta la hebra y escóndela, o déjala larga para coser.' }],
    rowsChart(rows, 0),
    `Medida aproximada: ${fmt(Math.max(...rows.map((r) => r.count)) / st)} cm de ancho × ${fmt(n / row)} cm de alto.`,
    total(rows),
    gauge,
  )
}

/** Corazón plano: base en punta tejida en filas y dos lóbulos redondeados. */
export function flatHeart({ width, gauge }) {
  const { st, row } = perCm(gauge)
  let W = Math.max(6, Math.round(width * st))
  if (W % 2) W++
  const half = W / 2
  const nBase = Math.max(3, Math.round(width * 0.62 * row))
  const widths = Array.from({ length: nBase }, (_, i) => Math.max(2, Math.round(2 + ((W - 2) * Math.pow(i / (nBase - 1), 0.8)))))
  widths[widths.length - 1] = W
  const base = rowsFromWidths(widths, tipStart(), 'b')
  const nLobe = Math.max(2, Math.round(width * 0.27 * row))
  const lw = Array.from({ length: nLobe }, (_, i) => {
    const t = (i + 1) / (nLobe + 0.4)
    return Math.max(1, Math.round(half * Math.sqrt(Math.max(0, 1 - t * t))))
  })
  const lobe = rowsFromWidths([half, ...lw], {
    count: half, tokens: repeat('sc', half),
    text: `1 cad, gira. 1 pb en cada uno de los siguientes ${half} puntos (${half})`,
    long: `Haz 1 cadeneta, da la vuelta al tejido y haz 1 punto bajo en cada uno de los siguientes ${half} puntos (la mitad de la fila). Tendrás ${half} puntos.`,
  }, 'l')
  lobe.forEach((r, i) => { r.label = `F${nBase + i + 1}` })
  const realW = Math.max(...base.map((r) => r.count)) / st
  return {
    ...done(
      'Corazón plano',
      [
        { id: 's1', title: 'Punta y base', intro: 'Se empieza por la punta de abajo y se ensancha hasta el ancho total.', rows: base, outro: 'No cortes la hebra: sigue con el primer lóbulo.', chart: rowsChart(base, 0) },
        {
          id: 's2', title: 'Lóbulos (haz 2)', repeat: 2,
          intro: `Cada lóbulo se teje sobre la mitad de la última fila (${half} puntos).`,
          rows: lobe,
          outro: 'Lóbulo 1: corta la hebra. Lóbulo 2: une el hilo en el primer punto libre de la última fila de la base y repite estas filas. Al final, si quieres, haz una vuelta de pb alrededor de todo el corazón para emparejar el borde.',
          chart: { ...rowsChart(lobe, 0), start: nBase },
        },
      ],
      null,
      `Medida aproximada: ${fmt(realW)} cm de ancho × ${fmt((nBase + nLobe + 1) / row)} cm de alto.`,
      total(base) + 2 * total(lobe),
      gauge,
    ),
  }
}
