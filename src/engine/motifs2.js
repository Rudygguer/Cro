// Más motivos con los puntos de los patrones publicados: medio círculo y arcoíris en pa,
// aro en pa, luna sobre cadeneta, gota con punta, nube, y bordes decorativos con textura.
import { perCm, yarnMeters } from './gauge.js'
import { makeRow, fmt } from './builder.js'
import { circleRounds, HEIGHT, stName } from './motifs.js'

const unit = (gauge) => {
  const { st, row } = perCm(gauge)
  return { st, row, h: (s) => HEIGHT[s] / row }
}

// ---------- Bordes decorativos ----------

/**
 * Bordes con textura. m = puntos de la vuelta anterior que usa cada motivo.
 * eq = hilo de un motivo comparado con un pb; h = alto (en vueltas de pb).
 */
export const BORDERS = {
  ninguno: { name: 'Sin borde' },
  pb: {
    name: 'Punto bajo', m: 1, eq: 1, h: 1,
    short: '1 pb', long: '1 punto bajo',
    els: () => [{ k: 'grp', n: 1, st: 'pb' }],
  },
  cangrejo: {
    name: 'Punto cangrejo (cordón)', m: 1, eq: 1.2, h: 1,
    short: '1 punto cangrejo', long: '1 punto cangrejo (un punto bajo tejido hacia atrás, de izquierda a derecha)',
    els: () => [{ k: 'grp', n: 1, st: 'cangrejo' }],
    note: 'El punto cangrejo se teje al revés: de izquierda a derecha (si eres zurda, de derecha a izquierda). Forma un cordón retorcido.',
  },
  picot: {
    name: 'Piquitos (picot)', m: 3, eq: 5.3, h: 1.6,
    short: '3 pb, picot (cad 3, 1 pd en la 1ª de esas cad)', long: '3 puntos bajos y un piquito: 3 cadenetas y 1 punto deslizado en la primera de ellas',
    els: () => [{ k: 'grp', n: 1, st: 'pb' }, { k: 'grp', n: 1, st: 'pb' }, { k: 'grp', n: 1, st: 'pb' }, { k: 'picot' }],
  },
  concha: {
    name: 'Conchitas', m: 4, eq: 12, h: 2.6,
    short: 'salta 1, 5 pa en el siguiente, salta 1, 1 pb en el siguiente', long: 'salta 1 punto, 5 puntos altos en el siguiente (una conchita), salta 1 punto y 1 punto bajo en el siguiente',
    els: () => [{ k: 'grp', sts: ['pa', 'pa', 'pa', 'pa', 'pa'] }, { k: 'grp', n: 1, st: 'pb' }],
  },
  pina: {
    name: 'Punto piña (puff)', m: 2, eq: 5, h: 2.3,
    short: '1 punto piña en el siguiente, cad 1, salta 1', long: '1 punto piña en el siguiente punto, 1 cadeneta y salta 1 punto',
    els: () => [{ k: 'grp', n: 1, st: 'pina' }, { k: 'ch', n: 1 }],
    note: 'Punto piña: (lazada, mete la aguja en el punto y saca una lazada larga) 3 veces; lazada y pásala por todos los lazos; 1 cad para cerrar.',
  },
  garbanzo: {
    name: 'Punto garbanzo (popcorn)', m: 3, eq: 13, h: 2.4,
    short: '1 garbanzo en el siguiente, 1 pb en cada uno de los 2 siguientes', long: '1 punto garbanzo en el siguiente punto y 1 punto bajo en cada uno de los 2 siguientes',
    els: () => [{ k: 'grp', n: 1, st: 'garbanzo' }, { k: 'grp', n: 1, st: 'pb' }, { k: 'grp', n: 1, st: 'pb' }],
    note: 'Punto garbanzo: 5 pa en el mismo punto; saca la aguja, métela en el primer pa y vuelve a tomar el lazo; pásalo por el primer pa (queda una bolita) y haz 1 cad para cerrar.',
  },
}
export const BORDER_OPTIONS = Object.entries(BORDERS).map(([value, b]) => ({ value, label: b.name }))

/**
 * Vuelta de borde sobre `count` puntos. En los polígonos (sides > 2) se trabaja lado por lado
 * con 3 pb en cada esquina.
 */
export function borderRound({ kind, count, sides = 0, id, label }) {
  const b = BORDERS[kind]
  if (!b || !b.m) return null
  const per = sides > 2 ? Math.floor(count / sides) : count
  const reps = Math.floor(per / b.m)
  const rem = per - reps * b.m
  const remTxt = rem ? `, 1 pb en cada uno de los ${rem} puntos que quedan` : ''
  const remLong = rem ? ` Si te quedan ${rem} punto${rem > 1 ? 's' : ''} antes de la esquina o del final, haz 1 punto bajo en cada uno.` : ''
  const motif = b.m === 1 ? `${b.short} en cada punto` : `(${b.short}) x${reps}`
  const text = sides > 2
    ? `Borde: cad 1. Repite ${sides} veces: 3 pb en el esp de la esquina, ${motif}${remTxt}. Une con 1 pd`
    : `Borde: cad 1. ${motif}${remTxt}. Une con 1 pd`
  const long = `Esta vuelta es el borde decorativo. Teje 1 cadeneta. ${sides > 2 ? `En cada lado: 3 puntos bajos en el espacio de la esquina y luego ` : ''}${b.m === 1 ? `${b.long} en cada punto` : `repite ${reps} veces: ${b.long}`}.${remLong} Une con 1 punto deslizado.`
  const blocks = sides > 2 ? sides : 1
  const els = Array.from({ length: blocks }, () => [
    ...(sides > 2 ? [{ k: 'grp', n: 3, st: 'pb', corner: true }] : []),
    ...Array.from({ length: reps }, () => b.els()).flat(),
    ...Array.from({ length: rem }, () => ({ k: 'grp', n: 1, st: 'pb' })),
  ]).flat()
  return {
    row: makeRow({ id, label, count: blocks * (reps + rem), tokens: null, text, long, notes: b.note ? [b.note] : [] }),
    round: { shape: sides > 2 ? sides : 'circle', elements: els },
    eq: blocks * (reps * b.eq + rem + (sides > 2 ? 3 : 0)),
  }
}

/** Agrega un borde a un patrón de vueltas (círculo, polígono…). */
export function withBorder(pattern, kind, gauge, { sides = 0 } = {}) {
  if (!kind || kind === 'ninguno' || !pattern.chart || pattern.chart.type !== 'granny') return pattern
  const sec = pattern.sections[0]
  const last = sec.rows[sec.rows.length - 1]
  const n = sec.rows.length + 1
  const b = borderRound({ kind, count: last.count, sides, id: `r${n}`, label: `V${n}` })
  if (!b) return pattern
  return {
    ...pattern,
    sections: [{ ...sec, rows: [...sec.rows, b.row], outro: 'Final: corta la hebra y escóndela por detrás.' }],
    chart: { ...pattern.chart, rowIds: [...pattern.chart.rowIds, b.row.id], rounds: [...pattern.chart.rounds, b.round] },
    meters: pattern.meters + yarnMeters(b.eq, gauge),
  }
}

// ---------- Medio círculo y arcoíris en punto alto ----------

/** Filas de un medio círculo en pa: 7, 14, 21… girando al final de cada fila. */
function halfRows(R, notes = []) {
  const rows = []
  const rounds = []
  for (let r = 1; r <= R; r++) {
    const count = 7 * r
    let text
    let long
    let block
    if (r === 1) {
      text = 'En un anillo mágico: cad 3 (cuenta como 1 pa) y 6 pa. Tira de la hebra para cerrar el anillo, sin unir (7)'
      long = 'Haz un anillo mágico. Teje 3 cadenetas (cuentan como el primer punto alto) y 6 puntos altos dentro del anillo. Cierra el anillo tirando de la hebra, pero no unas los extremos: queda medio círculo.'
      block = [{ k: 'grp', n: 1, st: 'pa' }]
    } else if (r === 2) {
      text = 'cad 3 (cuenta como 1 pa), gira. 1 pa en el mismo punto, 2 pa en cada punto hasta el final (14)'
      long = 'Teje 3 cadenetas (cuentan como 1 punto alto) y da la vuelta al tejido. Haz 1 punto alto en el mismo punto donde salen las cadenetas y luego 2 puntos altos en cada punto hasta el final. Tendrás 14 puntos altos.'
      block = [{ k: 'grp', n: 2, st: 'pa' }]
    } else {
      const s = r - 2
      text = `cad 3 (cuenta como 1 pa), gira. Repite 7 veces: ${s === 1 ? '1 pa' : `${s} pa`}, 2 pa en el siguiente. La cad 3 es el primer pa (${count})`
      long = `Teje 3 cadenetas (cuentan como el primer punto alto) y da la vuelta al tejido. Repite 7 veces: 1 punto alto en cada uno de los siguientes ${s === 1 ? 'punto' : `${s} puntos`} y 2 puntos altos en el siguiente. Tendrás ${count} puntos altos.`
      block = [...Array.from({ length: s }, () => ({ k: 'grp', n: 1, st: 'pa' })), { k: 'grp', n: 2, st: 'pa' }]
    }
    rows.push(makeRow({ id: `f${r}`, label: `F${r}`, count, tokens: null, text, long, notes: notes[r - 1] || [] }))
    rounds.push({ shape: 'circle', half: true, elements: Array.from({ length: 7 }, () => block).flat() })
  }
  return { rows, rounds }
}

export function semicirclePa({ diameter, gauge }) {
  const u = unit(gauge)
  const R = Math.max(1, Math.round(diameter / 2 / u.h('pa')))
  const { rows, rounds } = halfRows(R)
  return {
    title: 'Medio círculo',
    sections: [{ id: 's1', title: 'Instrucciones', intro: 'Se teje en punto alto, en filas de ida y vuelta desde el centro: cada fila suma 7 puntos.', rows, outro: 'Final: corta la hebra y escóndela.' }],
    chart: { type: 'granny', rowIds: rows.map((r) => r.id), rounds, sides: 0, half: true },
    size: `Medida aproximada: ${fmt(2 * R * u.h('pa'))} cm de ancho × ${fmt(R * u.h('pa'))} cm de alto.`,
    meters: yarnMeters(rows.reduce((a, r) => a + r.count * 2.2 + 1.8, 0), gauge),
  }
}

const RAINBOW = ['morado', 'azul', 'verde', 'amarillo', 'naranja', 'rojo']

export function rainbowPa({ diameter, bands = 6, gauge }) {
  const u = unit(gauge)
  const R = Math.max(bands, Math.round(diameter / 2 / u.h('pa')))
  const colors = RAINBOW.slice(RAINBOW.length - bands)
  const bandOf = (i) => Math.min(bands - 1, Math.floor((i * bands) / R))
  const notes = Array.from({ length: R }, (_, i) => (i === 0 ? [`Empieza en ${colors[0]}.`] : bandOf(i) !== bandOf(i - 1) ? [`Cambia a ${colors[bandOf(i)]}: haz la última lazada de la fila anterior con el color nuevo.`] : []))
  const { rows, rounds } = halfRows(R, notes)
  const per = Array(bands).fill(0)
  rows.forEach((r, i) => { per[bandOf(i)] += r.count * 2.2 + 1.8 })
  return {
    title: 'Arcoíris',
    sections: [{
      id: 's1', title: 'Instrucciones',
      intro: `Se teje en punto alto, en filas de ida y vuelta desde el centro, como los arcoíris clásicos. Cada franja es de un color, de adentro hacia afuera: ${colors.join(', ')}.`,
      rows,
      outro: 'Final: esconde todas las hebras por detrás. Si quieres, cose una nube en cada punta.',
    }],
    chart: { type: 'granny', rowIds: rows.map((r) => r.id), rounds, sides: 0, half: true },
    size: `Medida aproximada: ${fmt(2 * R * u.h('pa'))} cm de ancho × ${fmt(R * u.h('pa'))} cm de alto.`,
    meters: yarnMeters(per.reduce((a, b) => a + b, 0), gauge),
    colors: colors.map((c, i) => ({ name: c, meters: yarnMeters(per[i], gauge) })),
  }
}

// ---------- Aro plano en punto alto ----------

export function ringPa({ diameter, hole, gauge }) {
  const u = unit(gauge)
  const C = Math.max(12, Math.round((Math.PI * hole * u.st) / 12) * 12)
  const R = Math.max(1, Math.round((diameter - hole) / 2 / u.h('pa')))
  const rows = []
  const rounds = []
  let prev = C
  let eq = C * 0.6
  for (let r = 1; r <= R; r++) {
    let count
    let text
    let long
    let els
    if (r === 1) {
      count = C
      text = `cad ${C} y une con 1 pd en la primera cad para formar un aro, sin torcer la cadeneta. cad 3 (cuenta como 1 pa) y 1 pa en cada cad. Une con 1 pd en la 3ª cad del inicio (${C})`
      long = `Teje ${C} cadenetas y únelas en un aro con 1 punto deslizado en la primera, cuidando que la cadeneta no quede torcida. Teje 3 cadenetas (cuentan como el primer punto alto) y 1 punto alto en cada cadeneta. Une con 1 punto deslizado. Tendrás ${C} puntos altos.`
      els = Array.from({ length: C }, () => ({ k: 'grp', n: 1, st: 'pa' }))
    } else {
      count = prev + 12
      const s = prev / 12 - 1
      const a = r % 2 === 0 ? Math.floor(s / 2) : 0
      const parts = [a ? `${a} pa` : null, '2 pa en el siguiente', s - a ? `${s - a} pa` : null].filter(Boolean)
      text = `cad 3 (cuenta como 1 pa). Repite 12 veces: ${parts.join(', ')}. Une con 1 pd (${count})`
      long = `Teje 3 cadenetas (cuentan como el primer punto alto). Repite 12 veces: ${parts.join(', ').replace(/pa/g, 'puntos altos')}. Une con 1 punto deslizado. Tendrás ${count} puntos altos.`
      const block = [...Array.from({ length: a }, () => ({ k: 'grp', n: 1, st: 'pa' })), { k: 'grp', n: 2, st: 'pa' }, ...Array.from({ length: s - a }, () => ({ k: 'grp', n: 1, st: 'pa' }))]
      els = Array.from({ length: 12 }, () => block).flat()
    }
    rows.push(makeRow({ id: `r${r}`, label: `V${r}`, count, tokens: null, text, long }))
    rounds.push({ shape: 'circle', elements: els })
    eq += count * 2.2 + 1.8
    prev = count
  }
  return {
    title: 'Aro plano',
    sections: [{ id: 's1', title: 'Instrucciones', intro: 'Se empieza con una cadeneta cerrada del tamaño del agujero y se teje alrededor en punto alto, con 12 aumentos por vuelta para que quede plano.', rows, outro: 'Final: corta la hebra y escóndela.' }],
    chart: { type: 'granny', rowIds: rows.map((r) => r.id), rounds, sides: 0, hole: true },
    size: `Medida aproximada: ${fmt(hole + 2 * R * u.h('pa'))} cm de diámetro con un agujero de ${fmt(C / (Math.PI * u.st))} cm.`,
    meters: yarnMeters(eq, gauge),
  }
}

// ---------- Luna sobre cadeneta ----------

/** Luna creciente: una sola pasada por un lado de la cadeneta, con aumentos en el medio para que se curve. */
export function moonChain({ size, gauge }) {
  const u = unit(gauge)
  const n = Math.max(8, Math.round(size * u.st * 0.85))
  const m = n - 1
  const extra = size > 9 ? Math.min(3, Math.round((size - 9) / 3) + 1) : 0
  const top = Math.max(2.3, Math.min(HEIGHT.pdd, (size * 0.32 * u.row) - extra))
  const entries = []
  for (let i = 0; i < m; i++) {
    const t = (i + 0.5) / m
    const h = Math.max(0.4, top * Math.pow(Math.sin(Math.PI * t), 0.9))
    const st = h < 0.7 ? 'pd' : h < 1.3 ? 'pb' : h < 1.9 ? 'mpa' : h < 2.75 ? 'pa' : h < 3.65 ? 'pad' : 'pdd'
    // Aumentos en el tercio del medio: el borde de afuera queda más largo y la luna se curva.
    const inc = t > 0.3 && t < 0.7 && st !== 'pd'
    entries.push(inc ? { sts: [st, st] } : st)
  }
  const runs = []
  for (const e of entries) {
    const key = typeof e === 'string' ? e : `2${e.sts[0]}`
    if (runs.length && runs[runs.length - 1].key === key) runs[runs.length - 1].n++
    else runs.push({ key, e, n: 1 })
  }
  const short = runs.map((r) => (typeof r.e === 'string' ? `${r.n} ${r.e}` : r.n === 1 ? `2 ${r.e.sts[0]} en la siguiente` : `2 ${r.e.sts[0]} en cada una de las ${r.n} siguientes`)).join(', ')
  const long = runs.map((r) => (typeof r.e === 'string' ? stName(r.e, r.n) : `2 ${stName(r.e.sts[0], 2).replace(/^2 /, '')} en cada una de las siguientes ${r.n === 1 ? 'cadeneta' : `${r.n} cadenetas`}`)).join(', ')
  const count = entries.reduce((a, e) => a + (typeof e === 'string' ? 1 : 2), 0)
  const rows = [makeRow({
    id: 'r1', label: 'F1', count, tokens: null,
    text: `cad ${n}. Desde la 2ª cad desde la aguja: ${short} (${count})`,
    long: `Teje ${n} cadenetas. Empezando en la segunda cadeneta desde la aguja, ${long}. Los puntos van de bajos a altos y otra vez a bajos; los dobles del medio hacen que la luna se curve.`,
  })]
  const layers = []
  let c = count
  for (let e = 1; e <= extra; e++) {
    const incs = Math.max(2, Math.round(c * 0.12))
    c += incs
    rows.push(makeRow({
      id: `r${e + 1}`, label: `F${e + 1}`, count: c, tokens: null,
      text: `cad 1, gira. 1 pb en cada punto por el borde de afuera, con ${incs} aumentos repartidos en el medio (${c})`,
      long: `Teje 1 cadeneta y da la vuelta. Haz 1 punto bajo en cada punto del borde curvo de afuera, y ${incs} aumentos (2 puntos bajos en el mismo punto) repartidos en la parte del medio, para que la luna siga curvándose. Tendrás ${c} puntos.`,
    }))
    layers.push({ side: 'top', entries: Array.from({ length: Math.min(c, 40) }, () => 'pb') })
  }
  const eq = entries.reduce((a, e) => a + (typeof e === 'string' ? { pd: 0.5, pb: 1, mpa: 1.5, pa: 2.2, pad: 3, pdd: 3.8 }[e] : 2 * { pb: 1, mpa: 1.5, pa: 2.2, pad: 3, pdd: 3.8 }[e.sts[0]]), 0) + n * 0.6 + rows.slice(1).reduce((a, r) => a + r.count, 0)
  return {
    title: 'Luna',
    sections: [{ id: 's1', title: 'Instrucciones', intro: 'La luna se teje sobre una cadeneta, por un solo lado: los puntos crecen hacia el medio y ahí van dobles, así el borde de afuera queda más largo y la pieza se curva sola.', rows, outro: 'Final: corta la hebra y escóndela. Si quieres, borda un ojito cerrado y una sonrisa.' }],
    chart: { type: 'chainround', rowIds: rows.map((r) => r.id), chain: n, sideA: entries, sideB: null, tip: [], layers },
    size: `Medida aproximada: ${fmt(size)} cm de punta a punta.`,
    meters: yarnMeters(eq, gauge),
  }
}

// ---------- Gota con punta ----------

export function dropPa({ width, height, gauge }) {
  const u = unit(gauge)
  const R = Math.max(1, Math.round(width / 2 / u.h('pa')))
  const c = circleRounds(R)
  const C = 12 * R
  const L = Math.max(3, Math.min(10, Math.round((height - width) * u.st)))
  const seq = Array.from({ length: L }, (_, i) => {
    const h = 1 + ((HEIGHT.pad - 1) * i) / Math.max(1, L - 1)
    return h < 1.3 ? 'pb' : h < 1.9 ? 'mpa' : h < 2.75 ? 'pa' : 'pad'
  })
  const n = R + 1
  const row = makeRow({
    id: `r${n}`, label: `V${n}`, count: C + 2 * L, tokens: null,
    text: `cad 1, 1 pb en cada uno de los ${C - 2} primeros puntos. La punta: 1 pb en el siguiente, cad ${L + 1}; desde la 2ª cad desde la aguja: ${seq.map((s) => `1 ${s}`).join(', ')}; 1 pb en el último punto. Une con 1 pd`,
    long: `Teje 1 cadeneta y haz 1 punto bajo en cada uno de los ${C - 2} primeros puntos. Para la punta: 1 punto bajo en el siguiente punto, ${L + 1} cadenetas y, bajando por ellas desde la segunda cadeneta desde la aguja, ${seq.map((s) => stName(s)).join(', ')}. Termina con 1 punto bajo en el último punto y une con 1 punto deslizado.`,
  })
  const els = [{ k: 'spike', sts: seq }, ...Array.from({ length: C }, () => ({ k: 'grp', n: 1, st: 'pb' }))]
  return {
    title: 'Gota plana',
    sections: [{ id: 's1', title: 'Instrucciones', intro: 'Primero se teje un círculo en punto alto; en la última vuelta, de punto bajo, se hace la punta sobre unas cadenetas.', rows: [...c.rows, row], outro: 'Final: corta la hebra y escóndela.' }],
    chart: { type: 'granny', rowIds: [...c.rows.map((r) => r.id), row.id], rounds: [...c.rounds, { shape: 'circle', elements: els }], sides: 0 },
    size: `Medida aproximada: ${fmt(2 * R * u.h('pa') + 0.6)} cm de ancho × ${fmt(2 * R * u.h('pa') + L / u.st)} cm de alto.`,
    meters: yarnMeters(c.eq + C + L * 2.5, gauge),
  }
}

/** Diagrama de la nube sobre su cadeneta: el óvalo de pb y las conchitas arriba. */
export function cloudChart(base, shellCount) {
  const rows = base.sections[0].rows
  const r1 = rows[0].tokens || []
  const side = Math.max(2, r1.filter((t) => t.seg === 'S1').length)
  const layers = rows.slice(1).map(() => ({ side: 'both', entries: Array.from({ length: side + 2 }, () => 'pb') }))
  layers.push({ side: 'top', entries: Array.from({ length: shellCount }, () => ({ sts: ['pa', 'pa', 'pa', 'pa', 'pa', 'pa'] })) })
  return {
    type: 'chainround',
    rowIds: rows.map((r) => r.id).concat([`r${rows.length + 1}`]),
    chain: side + 2,
    sideA: Array.from({ length: side }, () => 'pb'),
    sideB: null,
    mirror: true,
    tip: ['pb', 'pb', 'pb'],
    layers,
  }
}
