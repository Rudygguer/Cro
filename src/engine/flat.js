// Figuras planas.
import { perCm, yarnMeters } from './gauge.js'
import { makeRow, roundsFromCounts, fmt } from './builder.js'
import { tok, repeat, plainShort, plainLong, sumProduced, distribute } from './notation.js'

const closeRound = 'Al final de cada vuelta, haz 1 punto deslizado en el primer punto para cerrarla.'

function done(title, sections, chart, size, totalStitches, gauge, extra = {}) {
  return { title, sections, chart, size, meters: yarnMeters(totalStitches, gauge), ...extra }
}

const total = (rows) => rows.reduce((n, r) => n + (r.count || 0), 0)

/** Círculo plano (o hexágono si no se alternan los aumentos). */
export function circle({ diameter, gauge, hexagon = false }) {
  const { st, row } = perCm(gauge)
  const rounds = Math.max(2, Math.round((diameter / 2) * row))
  const counts = Array.from({ length: rounds }, (_, i) => 6 * (i + 1))
  const rows = roundsFromCounts(counts, { stagger: !hexagon })
  const width = counts[counts.length - 1] / (Math.PI * st)
  const realD = Math.max(width, (2 * rounds) / row)
  return done(
    hexagon ? 'Hexágono plano' : 'Círculo plano',
    [{
      id: 's1',
      title: 'Instrucciones',
      intro: hexagon
        ? 'Los aumentos van siempre en el mismo sitio, así se forman las 6 esquinas.'
        : 'Los aumentos se alternan de sitio en cada vuelta para que el círculo quede redondo.',
      rows,
      outro: 'Final: haz 1 punto deslizado, corta la hebra y escóndela (o déjala larga si vas a coser la pieza).',
    }],
    { type: 'radial', rowIds: rows.map((r) => r.id), rounds: rows.map((r) => r.tokens), polygon: hexagon ? 6 : 0 },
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

/** Estrella plana: centro en vueltas y cada punta en filas. */
export function star({ points, diameter, gauge }) {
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
  const rows = []
  let prev = w
  for (let i = 1; i <= pointRows; i++) {
    let tokens = repeat('sc', prev)
    if (i > 1) {
      const target = Math.max(1, Math.round(w - ((w - 1) * (i - 1)) / Math.max(1, pointRows - 1)))
      const diff = prev - target
      if (diff >= 2 && prev >= 4) tokens = [tok('dec'), ...repeat('sc', prev - 4), tok('dec')]
      else if (diff >= 1 && prev >= 2) tokens = [tok('dec'), ...repeat('sc', prev - 2)]
    }
    const count = sumProduced(tokens)
    rows.push(makeRow({
      id: `p${i}`,
      label: `F${i}`,
      tokens,
      count,
      text: i === 1 ? `1 pb en cada uno de los siguientes ${prev} puntos (${count})` : `1 cad, gira. ${plainShort(tokens)} (${count})`,
      long: i === 1
        ? `Haz 1 punto bajo en cada uno de los siguientes ${prev} puntos del centro. Tendrás ${count} puntos.`
        : `Haz 1 cadeneta y da la vuelta al tejido. Haz ${plainLong(tokens)}. Tendrás ${count} puntos.`,
    }))
    prev = count
  }
  const all = [...center, ...rows]
  return done(
    `Estrella de ${points} puntas`,
    [
      { id: 's1', title: 'Centro', intro: closeRound, rows: center, outro: 'No cortes la hebra: sigue con la primera punta.' },
      {
        id: 's2',
        title: `Puntas (repite ${points} veces)`,
        repeat: points,
        intro: `Cada punta se teje en filas sobre ${w} puntos del centro.`,
        rows,
        outro: `Corta la hebra y escóndela. Para la siguiente punta, une el hilo en el siguiente punto libre del centro y repite estas filas. Haz ${points} puntas en total.`,
      },
    ],
    { type: 'star', points, rowIds: all.map((r) => r.id), center: center.map((r) => r.tokens), pointRows: rows.map((r) => r.tokens), centerIds: center.map((r) => r.id), pointIds: rows.map((r) => r.id) },
    `Medida aproximada: ${fmt((2 * centerRounds + 2 * pointRows) / row)} cm de punta a punta.`,
    total(center) + total(rows) * points,
    gauge,
  )
}

export { distribute }
