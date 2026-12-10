// Motivos planos tejidos con los puntos que usan los patrones publicados:
// círculos y polígonos en punto alto, corazón en anillo, hoja sobre cadeneta,
// flor de pétalos en arcos, estrella y sol con puntas sobre cadeneta, mariposa en anillo.
// El diagrama de todos usa el tipo 'granny' (vueltas desde el centro con grupos de puntos)
// salvo la hoja, que usa 'chainround' (puntos a los dos lados de una cadeneta).
import { perCm, yarnMeters } from './gauge.js'
import { makeRow, fmt } from './builder.js'

/** Alto de cada punto, medido en vueltas de punto bajo. */
export const HEIGHT = { pd: 0.4, pb: 1, mpa: 1.6, pa: 2.3, pad: 3.2, pdd: 4.1 }
/** Hilo que gasta cada punto, comparado con un punto bajo. */
const EQ = { pd: 0.5, pb: 1, mpa: 1.5, pa: 2.2, pad: 3, pdd: 3.8, cad: 0.6 }
const NAMES = {
  pd: ['punto deslizado', 'puntos deslizados'],
  pb: ['punto bajo', 'puntos bajos'],
  mpa: ['medio punto alto', 'medios puntos altos'],
  pa: ['punto alto', 'puntos altos'],
  pad: ['punto alto doble', 'puntos altos dobles'],
  pdd: ['punto alto triple', 'puntos altos triples'],
}
/** Cadenetas de subida que reemplazan al primer punto de cada tipo. */
const RISE = { pb: 1, mpa: 2, pa: 3, pad: 4, pdd: 5 }
const TALL = ['mpa', 'pa', 'pad', 'pdd']

export const stName = (st, n = 1) => `${n} ${NAMES[st][n === 1 ? 0 : 1]}`
const plural = (n, one, many) => (n === 1 ? one : many)
const join = (list) => (list.length > 1 ? `${list.slice(0, -1).join(', ')} y ${list[list.length - 1]}` : list[0] || '')

/** El punto cuyo alto se parece más a h (en vueltas de pb), entre los permitidos. */
export function stitchFor(h, allowed = ['pb', 'mpa', 'pa', 'pad', 'pdd']) {
  return allowed.reduce((best, st) => (Math.abs(HEIGHT[st] - h) < Math.abs(HEIGHT[best] - h) ? st : best), allowed[0])
}

/** Agrupa una secuencia de puntos en tramos: ['pb','pa','pa'] → [{st:'pb',n:1},{st:'pa',n:2}]. */
function runs(seq) {
  const out = []
  for (const st of seq) {
    if (out.length && out[out.length - 1].st === st) out[out.length - 1].n++
    else out.push({ st, n: 1 })
  }
  return out
}
const seqShort = (seq) => runs(seq).map((r) => `${r.n} ${r.st}`).join(', ')
const seqLong = (seq) => join(runs(seq).map((r) => stName(r.st, r.n)))

/** Lleva la cuenta del hilo: cuántos puntos de cada tipo y cuántas cadenetas. */
function counter() {
  const c = { pd: 0, pb: 0, mpa: 0, pa: 0, pad: 0, pdd: 0, cad: 0 }
  return {
    add(st, n = 1) { c[st] += n },
    seq(seq) { seq.forEach((st) => c[st]++) },
    eq: () => Object.entries(c).reduce((a, [k, v]) => a + EQ[k] * v, 0),
    raw: c,
  }
}

const unit = (gauge) => {
  const { st, row } = perCm(gauge)
  return { st, row, h: (s) => HEIGHT[s] / row, cw: 1 / st }
}

// ---------- Círculo en punto alto ----------

/** Vueltas de un círculo en pa (12, 24, 36…), con los aumentos alternados para que quede redondo. */
export function circleRounds(R, { prefix = 'r', first = 1 } = {}) {
  const rows = []
  const rounds = []
  const k = counter()
  for (let r = 1; r <= R; r++) {
    const id = `${prefix}${first + r - 1}`
    const label = `V${first + r - 1}`
    if (r === 1) {
      rows.push(makeRow({
        id, label, count: 12, tokens: null,
        text: 'En un anillo mágico: cad 3 (cuenta como 1 pa) y 11 pa. Cierra el anillo y une con 1 pd en la 3ª cad del inicio (12)',
        long: 'Haz un anillo mágico. Teje 3 cadenetas (cuentan como el primer punto alto) y 11 puntos altos dentro del anillo. Tira de la hebra para cerrar el anillo y une con 1 punto deslizado en la tercera cadeneta del inicio. Tendrás 12 puntos altos.',
      }))
      rounds.push({ shape: 'circle', elements: Array.from({ length: 12 }, () => ({ k: 'grp', n: 1, st: 'pa' })) })
      k.add('pa', 12)
      continue
    }
    if (r === 2) {
      rows.push(makeRow({
        id, label, count: 24, tokens: null,
        text: 'cad 3 (cuenta como 1 pa), 1 pa en el mismo punto, 2 pa en cada punto. Une con 1 pd en la 3ª cad del inicio (24)',
        long: 'Teje 3 cadenetas (cuentan como 1 punto alto) y 1 punto alto en el mismo punto: es el primer aumento. Haz 2 puntos altos en cada punto de la vuelta. Une con 1 punto deslizado en la tercera cadeneta del inicio. Tendrás 24 puntos altos.',
      }))
      rounds.push({ shape: 'circle', elements: Array.from({ length: 12 }, () => ({ k: 'grp', n: 2, st: 'pa' })) })
      k.add('pa', 24)
      continue
    }
    const s = r - 2 // puntos sueltos entre aumentos
    const a = r % 2 === 0 ? Math.floor(s / 2) : 0
    const b = s - a
    const parts = []
    const partsLong = []
    if (a) { parts.push(`${a} pa`); partsLong.push(`1 punto alto en cada uno de los siguientes ${a === 1 ? 'punto' : `${a} puntos`}`) }
    parts.push('2 pa en el siguiente')
    partsLong.push('2 puntos altos en el siguiente punto')
    if (b) { parts.push(`${b} pa`); partsLong.push(`1 punto alto en cada uno de los siguientes ${b === 1 ? 'punto' : `${b} puntos`}`) }
    const count = 12 * r
    rows.push(makeRow({
      id, label, count, tokens: null,
      text: `cad 3 (cuenta como 1 pa). Repite 12 veces: ${parts.join(', ')}. La cad 3 es el primer pa de la vuelta. Une con 1 pd en la 3ª cad del inicio (${count})`,
      long: `Teje 3 cadenetas: cuentan como el primer punto alto de la vuelta. Repite 12 veces: ${join(partsLong)}. Une con 1 punto deslizado en la tercera cadeneta del inicio. Tendrás ${count} puntos altos.${a ? ' Los aumentos van corridos respecto a la vuelta anterior para que el círculo quede redondo.' : ''}`,
    }))
    const block = [
      ...Array.from({ length: a }, () => ({ k: 'grp', n: 1, st: 'pa' })),
      { k: 'grp', n: 2, st: 'pa' },
      ...Array.from({ length: b }, () => ({ k: 'grp', n: 1, st: 'pa' })),
    ]
    rounds.push({ shape: 'circle', elements: Array.from({ length: 12 }, () => block).flat() })
    k.add('pa', count)
  }
  return { rows, rounds, eq: k.eq() + R * 3 * EQ.cad, count: 12 * R }
}

export function solidCircle({ diameter, gauge }) {
  const u = unit(gauge)
  const R = Math.max(1, Math.round(diameter / 2 / u.h('pa')))
  const { rows, rounds, eq } = circleRounds(R)
  return {
    title: 'Círculo plano',
    sections: [{
      id: 's1', title: 'Instrucciones',
      intro: 'Se teje en punto alto desde el centro, en vueltas cerradas y sin girar, como los posavasos y tapetes. Cada vuelta suma 12 puntos.',
      rows,
      outro: 'Final: corta la hebra, pásala por el último lazo y escóndela. Si la quieres más firme, haz una última vuelta de pb.',
    }],
    chart: { type: 'granny', rowIds: rows.map((r) => r.id), rounds, sides: 0 },
    size: `Medida aproximada: ${fmt(2 * R * u.h('pa'))} cm de diámetro, con ${R} vuelta${R > 1 ? 's' : ''}. En punto alto la medida cambia bastante según la mano: mide al terminar la vuelta 3.`,
    meters: yarnMeters(eq, gauge),
  }
}

// ---------- Polígonos en punto alto (cuadrado, triángulo, hexágono…) ----------

const POLY = {
  3: { name: 'Triángulo', first: 3, a: 3, c: 2 },
  4: { name: 'Cuadrado', first: 3, a: 2, c: 2 },
  5: { name: 'Pentágono', first: 2, a: 1, c: 3 },
  6: { name: 'Hexágono', first: 2, a: 1, c: 2 },
  8: { name: 'Octágono', first: 2, a: 1, c: 2 },
}

/**
 * Polígono macizo en pa, desde el centro: en cada esquina (a pa, cad c, a pa) y 1 pa en cada pa.
 * size = distancia del centro al medio de un lado (apotema), en cm.
 */
export function solidPolygon({ sides, apothem, gauge }) {
  const N = POLY[sides] ? sides : 6
  const { name, first: g1, a, c } = POLY[N]
  const u = unit(gauge)
  const R = Math.max(1, Math.round(apothem / u.h('pa')))
  const rows = []
  const rounds = []
  const k = counter()
  const chTxt = `cad ${c}`
  const chLong = `${c} cadeneta${c > 1 ? 's' : ''}`
  rows.push(makeRow({
    id: 'r1', label: 'V1', count: N * g1, tokens: null,
    text: `En un anillo mágico: cad 3 (cuenta como 1 pa), ${g1 - 1} pa, ${chTxt}, (${g1} pa, ${chTxt}) x${N - 1}. Cierra el anillo y une con 1 pd en la 3ª cad del inicio (${N * g1} pa)`,
    long: `Haz un anillo mágico. Teje 3 cadenetas (cuentan como el primer punto alto) y ${g1 - 1} punto${g1 - 1 > 1 ? 's' : ''} alto${g1 - 1 > 1 ? 's' : ''} más dentro del anillo; luego ${chLong}: es la primera esquina. Repite ${N - 1} veces más: ${g1} puntos altos en el anillo y ${chLong}. Tira de la hebra para cerrar el anillo y une con 1 punto deslizado en la tercera cadeneta del inicio. Tendrás ${N} grupos de ${g1} puntos altos y ${N} esquinas.`,
  }))
  rounds.push({ shape: N, elements: Array.from({ length: N }, () => [{ k: 'grp', n: g1, st: 'pa' }, { k: 'ch', n: c, corner: true }]).flat() })
  k.add('pa', N * g1)
  k.add('cad', 3 + N * c)
  let side = g1
  for (let r = 2; r <= R; r++) {
    const prev = side
    side = prev + 2 * a
    const corner = `(${a} pa, ${chTxt}, ${a} pa)`
    const cornerLong = `${stName('pa', a)}, ${chLong} y otro${a > 1 ? 's' : ''} ${stName('pa', a)}`
    const startHalf = a > 1 ? `cad 3 (cuenta como 1 pa), ${a - 1} pa, ${chTxt}, ${a} pa en el mismo esp` : `cad 3 (cuenta como 1 pa), ${chTxt}, 1 pa en el mismo esp`
    rows.push(makeRow({
      id: `r${r}`, label: `V${r}`, count: N * side, tokens: null,
      text: `pd hasta el primer esp de esquina. ${startHalf}. Repite ${N - 1} veces: 1 pa en cada uno de los siguientes ${prev} pa, ${corner} en el siguiente esp de esquina. Para terminar, 1 pa en cada uno de los últimos ${prev} pa. Une con 1 pd en la 3ª cad del inicio (${N * side} pa)`,
      long: `Haz puntos deslizados hasta llegar al primer espacio de esquina. Allí teje 3 cadenetas (cuentan como 1 punto alto)${a > 1 ? ` y ${stName('pa', a - 1)}` : ''}, luego ${chLong} y ${stName('pa', a)} más en el mismo espacio. Repite ${N - 1} veces: 1 punto alto en cada uno de los siguientes ${prev} puntos altos y, en el siguiente espacio de esquina, ${cornerLong}. Para terminar, 1 punto alto en cada uno de los últimos ${prev} puntos. Une con 1 punto deslizado en la tercera cadeneta del inicio. Cada lado tendrá ${side} puntos altos.`,
    }))
    rounds.push({
      shape: N,
      elements: Array.from({ length: N }, () => [
        { k: 'grp', n: a, st: 'pa' }, { k: 'ch', n: c, corner: true }, { k: 'grp', n: a, st: 'pa' },
        ...Array.from({ length: prev }, () => ({ k: 'grp', n: 1, st: 'pa' })),
      ]).flat(),
    })
    k.add('pa', N * side)
    k.add('cad', 3 + N * c)
  }
  const ap = R * u.h('pa')
  const sideCm = 2 * ap * Math.tan(Math.PI / N)
  const size = N === 4
    ? `${fmt(sideCm)} cm de lado`
    : N === 3 ? `${fmt(sideCm)} cm de lado` : `${fmt(2 * ap)} cm de ancho (de lado a lado)`
  return {
    title: N === 4 ? 'Cuadrado macizo' : N === 3 ? 'Triángulo' : `${name} plano`,
    sections: [{
      id: 's1', title: 'Instrucciones',
      intro: `Se teje en punto alto desde el centro, en vueltas cerradas y sin girar. En cada esquina va (${a} pa, cad ${c}, ${a} pa) y en los lados 1 pa en cada pa.${N === 5 ? ' Si el pentágono se curva, teje un poco más flojo.' : ''}`,
      rows,
      outro: 'Final: corta la hebra, pásala por el último lazo y escóndela.',
    }],
    chart: { type: 'granny', rowIds: rows.map((r) => r.id), rounds, sides: N },
    size: `Medida aproximada: ${size}, con ${R} vuelta${R > 1 ? 's' : ''}.`,
    meters: yarnMeters(k.eq(), gauge),
  }
}

// ---------- Corazón en anillo ----------

/** Vueltas del corazón. Devuelve también los puntos de apoyo del borde (para el granny). */
export function heartRounds(R, gauge, prefix = 'r') {
  const u = unit(gauge)
  const rows = []
  const rounds = []
  const k = counter()
  const r1 = ['pad', 'pad', 'pad', 'pa', 'pa', 'pa', 'pa', 'pad', 'pa', 'pa', 'pa', 'pa', 'pad', 'pad', 'pad']
  rows.push(makeRow({
    id: `${prefix}1`, label: 'V1', count: 15, tokens: null,
    text: 'En un anillo mágico: cad 3, 3 pad, 4 pa, 1 pad, 4 pa, 3 pad, cad 3, 1 pd en el anillo. Tira de la hebra para cerrar bien el anillo (15)',
    long: 'Haz un anillo mágico. Dentro del anillo teje: 3 cadenetas, 3 puntos altos dobles, 4 puntos altos, 1 punto alto doble (será la punta de abajo), 4 puntos altos, 3 puntos altos dobles, 3 cadenetas y 1 punto deslizado en el anillo. Tira fuerte de la hebra para cerrar el anillo: la forma de corazón aparece al cerrar, con la hendidura arriba donde empezaste y terminaste.',
  }))
  rounds.push({
    shape: 'circle',
    elements: [{ k: 'ch', n: 3 }, ...r1.map((st) => ({ k: 'grp', n: 1, st })), { k: 'ch', n: 3 }, { k: 'grp', n: 1, st: 'pd' }],
  })
  k.seq(r1)
  k.add('cad', 6)
  k.add('pd')
  // Vueltas siguientes: aumentos en los lóbulos, lados derechos y (pa, cad 2, pa) en la punta.
  let lobe = 5
  let side = 2
  for (let r = 2; r <= R; r++) {
    const m = lobe / 5
    const lobeR = m > 1 ? `(${m - 1} pa, 2 pa en el siguiente) x5` : '2 pa en cada uno de los siguientes 5 puntos'
    const lobeL = m > 1 ? `(2 pa en el siguiente, ${m - 1} pa) x5` : '2 pa en cada uno de los siguientes 5 puntos'
    const lobeLong = m > 1 ? `repite 5 veces: 1 punto alto en cada uno de los siguientes ${m - 1 === 1 ? 'punto' : `${m - 1} puntos`} y 2 puntos altos en el siguiente` : '2 puntos altos en cada uno de los siguientes 5 puntos'
    const tip = r === 2 ? 'en el pad de la punta' : 'en el esp de la punta'
    const tipLong = r === 2 ? 'en el punto alto doble de la punta' : 'en el espacio de cadenetas de la punta'
    const newLobe = lobe + 5
    const newSide = side + 1
    const count = 2 * (newLobe + newSide)
    rows.push(makeRow({
      id: `${prefix}${r}`, label: `V${r}`, count, tokens: null,
      text: `1 pd en el centro de arriba, cad 2 (no cuenta). Lóbulo derecho: ${lobeR}. 1 pa en cada uno de los siguientes ${side} puntos. (1 pa, cad 2, 1 pa) ${tip}. 1 pa en cada uno de los siguientes ${side} puntos. Lóbulo izquierdo: ${lobeL}. cad 2, 1 pd en el centro de arriba (${count})`,
      long: `Empieza en la hendidura de arriba: 1 punto deslizado en el centro y 2 cadenetas (no cuentan como punto). Por el lóbulo de la derecha, ${lobeLong}. Baja por el lado con 1 punto alto en cada uno de los siguientes ${side} puntos. ${tipLong.charAt(0).toUpperCase() + tipLong.slice(1)} haz 1 punto alto, 2 cadenetas y 1 punto alto: así la punta queda marcada. Sube por el otro lado con 1 punto alto en cada uno de los siguientes ${side} puntos y por el lóbulo de la izquierda igual que en el derecho, pero empezando por el aumento. Termina con 2 cadenetas y 1 punto deslizado en el centro de arriba. Tendrás ${count} puntos altos.`,
    }))
    const lobeEls = (rev) => {
      const one = [...Array.from({ length: m - 1 }, () => ({ k: 'grp', n: 1, st: 'pa' })), { k: 'grp', n: 2, st: 'pa' }]
      const block = rev ? [...one].reverse() : one
      return Array.from({ length: 5 }, () => block).flat()
    }
    const sideEls = Array.from({ length: side }, () => ({ k: 'grp', n: 1, st: 'pa' }))
    rounds.push({
      shape: 'heart',
      elements: [
        { k: 'grp', n: 1, st: 'pd' }, { k: 'ch', n: 2 }, ...lobeEls(false), ...sideEls,
        { k: 'grp', n: 1, st: 'pa' }, { k: 'ch', n: 2 }, { k: 'grp', n: 1, st: 'pa' },
        ...sideEls, ...lobeEls(true), { k: 'ch', n: 2 }, { k: 'grp', n: 1, st: 'pd' },
      ],
    })
    k.add('pa', count)
    k.add('cad', 6)
    k.add('pd', 2)
    lobe = newLobe
    side = newSide
  }
  // Medidas: un corazón de una vuelta mide unos 2 pad de ancho; cada vuelta suma 1 pa por lado.
  const grow = (R - 1) * u.h('pa')
  const lobeR = u.h('pad') * 0.55 + grow
  const W = 2 * (u.h('pad') * 0.95) + 2 * grow
  const anchors = [
    { th: -Math.PI / 2, r: u.h('pd') + grow * 0.6, where: 'en el centro de arriba (la hendidura)' },
    { th: -Math.PI / 4, r: Math.hypot(W * 0.27, lobeR * 1.3), where: 'en lo más alto del lóbulo derecho' },
    { th: Math.PI / 10, r: W * 0.5, where: 'en el costado derecho' },
    { th: Math.PI / 2, r: u.h('pad') + grow * 1.1, where: 'en la punta de abajo' },
    { th: Math.PI - Math.PI / 10, r: W * 0.5, where: 'en el costado izquierdo' },
    { th: -3 * Math.PI / 4, r: Math.hypot(W * 0.27, lobeR * 1.3), where: 'en lo más alto del lóbulo izquierdo' },
  ]
  return { rows, rounds, eq: k.eq(), width: W, height: W * 0.95, anchors }
}

export function heartMotif({ width, gauge }) {
  const u = unit(gauge)
  const R = Math.max(1, 1 + Math.round((width - 2 * u.h('pad') * 0.95) / (2 * u.h('pa'))))
  const h = heartRounds(R, gauge)
  return {
    title: 'Corazón plano',
    sections: [{
      id: 's1', title: 'Instrucciones',
      intro: 'El corazón clásico se teje en un anillo mágico con puntos altos dobles para los lóbulos, puntos altos en los lados y un punto alto doble en la punta. Para hacerlo más grande se suman vueltas alrededor.',
      rows: h.rows,
      outro: 'Final: corta la hebra y escóndela por detrás. Si quieres un borde más prolijo, haz una vuelta de pd alrededor.',
    }],
    chart: { type: 'granny', rowIds: h.rows.map((r) => r.id), rounds: h.rounds, sides: 0 },
    size: `Medida aproximada: ${fmt(h.width)} cm de ancho × ${fmt(h.height)} cm de alto.`,
    meters: yarnMeters(h.eq, gauge),
  }
}

// ---------- Hoja y pétalo sobre una cadeneta ----------

/** Hoja (punta aguda) o pétalo (punta redonda): puntos a los dos lados de una cadeneta, de más bajos a más altos. */
export function chainLeaf({ length, width, gauge, kind = 'hoja' }) {
  const u = unit(gauge)
  const petal = kind === 'petalo'
  const n = Math.max(5, Math.round(length * u.st)) + 1 // cadenetas
  const m = n - 2 // puntos de cada lado (sin contar la punta)
  const half = (width / 2) * u.row // alto que necesita cada lado, en vueltas de pb
  const extra = Math.max(0, Math.min(3, Math.ceil(half - HEIGHT.pdd - 0.3)))
  const H = half - extra
  const prof = (t) => (petal
    ? (t < 0.65 ? Math.pow(Math.sin((Math.PI / 2) * (t / 0.65)), 0.8) : 0.82 + 0.18 * Math.cos(((t - 0.65) / 0.35) * Math.PI / 2))
    : Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.9))
  // Lado A: desde el tallo hacia la punta.
  const sideA = Array.from({ length: m }, (_, i) => stitchFor(Math.max(1, H * prof((i + 0.5) / m))))
  const tipSt = petal ? stitchFor(Math.max(1, H * 0.8)) : null
  const tip = petal ? [tipSt, tipSt, tipSt, tipSt, tipSt] : ['pb', 'cad2', 'pb']
  const sideB = [...sideA].reverse()
  const k = counter()
  k.seq(sideA)
  k.seq(sideB)
  if (petal) k.seq(tip.slice(0, 5)); else { k.add('pb', 2); k.add('cad', 2) }
  k.add('cad', n)
  const tipTxt = petal ? `5 ${tipSt} en la última cad` : '(1 pb, cad 2, 1 pb) en la última cad'
  const tipLong = petal ? `en la última cadeneta haz ${stName(tipSt, 5)}: es la punta redonda del pétalo` : 'en la última cadeneta haz 1 punto bajo, 2 cadenetas y otro punto bajo: es la punta de la hoja'
  const count = 2 * m + (petal ? 5 : 2)
  const rows = [makeRow({
    id: 'r1', label: 'V1', count, tokens: null,
    text: `cad ${n}. Desde la 2ª cad desde la aguja, un punto en cada cad: ${seqShort(sideA)}; ${tipTxt}. Por el otro lado de la cadeneta: ${seqShort(sideB)}. 1 pd en la primera cad (${count})`,
    long: `Teje ${n} cadenetas. Empezando en la segunda cadeneta contando desde la aguja, haz un punto en cada cadeneta: ${seqLong(sideA)}. Los puntos van creciendo y bajando de alto: eso le da la forma. Luego ${tipLong}. Gira la pieza y sigue por el otro lado de la cadeneta (por los hilos que quedaron libres) con ${seqLong(sideB)}. Termina con 1 punto deslizado en la primera cadeneta.`,
  })]
  const chartExtra = []
  let total = count
  for (let e = 1; e <= extra; e++) {
    total += 6
    rows.push(makeRow({
      id: `r${e + 1}`, label: `V${e + 1}`, count: total, tokens: null,
      text: `cad 1, 1 pb en cada punto alrededor; ${petal ? '2 pb en cada uno de los 3 puntos del medio de la punta' : '(1 pb, cad 2, 1 pb) en el esp de la punta'}; en la base, 3 pb en el mismo punto. Une con 1 pd (${total})`,
      long: `Teje 1 cadeneta y haz 1 punto bajo en cada punto alrededor de toda la pieza. ${petal ? 'En la punta, haz 2 puntos bajos en cada uno de los 3 puntos del medio para que siga redonda.' : 'En la punta, haz 1 punto bajo, 2 cadenetas y 1 punto bajo dentro del espacio de cadenetas.'} En la base haz 3 puntos bajos en el mismo punto. Une con 1 punto deslizado.`,
    }))
    k.add('pb', total)
    chartExtra.push(e)
  }
  const realW = 2 * (Math.max(...sideA.map((s) => HEIGHT[s])) + extra) / u.row
  return {
    title: petal ? 'Pétalo' : 'Hoja',
    sections: [{
      id: 's1', title: 'Instrucciones',
      intro: petal
        ? 'Se teje sobre una cadeneta, por los dos lados: los puntos suben de alto hacia la punta y terminan en un abanico redondo.'
        : 'Se teje sobre una cadeneta, por los dos lados: los puntos van de bajos (en las puntas) a altos (en el medio), y así sale la forma de hoja.',
      rows,
      outro: petal
        ? 'Final: corta la hebra dejando unos 20 cm para coser el pétalo.'
        : 'Final: si quieres tallo, haz 6 cad, vuelve con 5 pd por las cadenetas y une a la hoja. Corta la hebra y escóndela. Si quieres la vena del medio, borda una línea de pd por encima de la cadeneta.',
    }],
    chart: { type: 'chainround', rowIds: rows.map((r) => r.id), chain: n, sideA, mirror: true, tip, layers: chartExtra.map(() => ({ side: 'both', entries: Array.from({ length: m + 2 }, () => 'pb') })) },
    size: `Medida aproximada: ${fmt((n + 1) / u.st)} cm de largo × ${fmt(realW)} cm de ancho.`,
    meters: yarnMeters(k.eq(), gauge),
  }
}

// ---------- Flor de pétalos en arcos ----------

const FLOWER_LEVELS = [
  { center: 'pb', rounds: 1, loop: 3, petal: ['pb', 'mpa', 'pa', 'pa', 'pa', 'mpa', 'pb'] },
  { center: 'pb', rounds: 1, loop: 4, petal: ['pb', 'mpa', 'pa', 'pad', 'pad', 'pad', 'pa', 'mpa', 'pb'] },
  { center: 'pb', rounds: 1, loop: 5, petal: ['pb', 'mpa', 'pa', 'pad', 'pdd', 'pdd', 'pdd', 'pad', 'pa', 'mpa', 'pb'] },
  { center: 'pa', rounds: 1, loop: 5, petal: ['pb', 'mpa', 'pa', 'pad', 'pdd', 'pdd', 'pdd', 'pad', 'pa', 'mpa', 'pb'] },
  { center: 'pa', rounds: 2, loop: 6, petal: ['pb', 'mpa', 'pa', 'pa', 'pad', 'pdd', 'pdd', 'pdd', 'pdd', 'pad', 'pa', 'pa', 'mpa', 'pb'] },
]

function flowerRadius(L, u) {
  const c = L.center === 'pb' ? HEIGHT.pb : HEIGHT.pa * L.rounds
  return (c + 0.35 * L.loop + Math.max(...L.petal.map((s) => HEIGHT[s]))) / u.row
}

/** Vueltas de la flor; devuelve también el radio y las puntas de los pétalos (para el granny). */
export function flowerRounds(n, diameter, gauge, prefix = 'r') {
  const u = unit(gauge)
  const L = FLOWER_LEVELS.reduce((best, l) => (Math.abs(2 * flowerRadius(l, u) - diameter) < Math.abs(2 * flowerRadius(best, u) - diameter) ? l : best), FLOWER_LEVELS[0])
  const rows = []
  const rounds = []
  const k = counter()
  const C1 = 2 * n
  let r = 1
  if (L.center === 'pb') {
    rows.push(makeRow({
      id: `${prefix}${r}`, label: `V${r}`, count: C1, tokens: null,
      text: `${C1} pb en un anillo mágico. Une con 1 pd en el primer pb (${C1})`,
      long: `Haz un anillo mágico y teje dentro ${C1} puntos bajos. Tira de la hebra para cerrarlo y une con 1 punto deslizado en el primer punto bajo.`,
    }))
    rounds.push({ shape: 'circle', elements: Array.from({ length: C1 }, () => ({ k: 'grp', n: 1, st: 'pb' })) })
    k.add('pb', C1)
  } else {
    rows.push(makeRow({
      id: `${prefix}${r}`, label: `V${r}`, count: C1, tokens: null,
      text: `En un anillo mágico: cad 3 (cuenta como 1 pa) y ${C1 - 1} pa. Une con 1 pd en la 3ª cad del inicio (${C1})`,
      long: `Haz un anillo mágico. Teje 3 cadenetas (cuentan como el primer punto alto) y ${C1 - 1} puntos altos dentro del anillo. Ciérralo y une con 1 punto deslizado en la tercera cadeneta del inicio.`,
    }))
    rounds.push({ shape: 'circle', elements: Array.from({ length: C1 }, () => ({ k: 'grp', n: 1, st: 'pa' })) })
    k.add('pa', C1)
  }
  let C = C1
  if (L.rounds > 1) {
    r++
    C = 2 * C1
    rows.push(makeRow({
      id: `${prefix}${r}`, label: `V${r}`, count: C, tokens: null,
      text: `cad 3 (cuenta como 1 pa), 1 pa en el mismo punto, 2 pa en cada punto. Une con 1 pd (${C})`,
      long: `Teje 3 cadenetas (cuentan como 1 punto alto) y 1 punto alto en el mismo punto. Haz 2 puntos altos en cada punto de la vuelta y une con 1 punto deslizado. Tendrás ${C} puntos altos.`,
    }))
    rounds.push({ shape: 'circle', elements: Array.from({ length: C1 }, () => ({ k: 'grp', n: 2, st: 'pa' })) })
    k.add('pa', C)
  }
  const skip = C / n - 1
  r++
  rows.push(makeRow({
    id: `${prefix}${r}`, label: `V${r}`, count: n, tokens: null,
    text: `(1 pb en el siguiente punto, cad ${L.loop}, salta ${skip} punto${skip > 1 ? 's' : ''}) x${n}. Une con 1 pd en el primer pb (${n} arcos)`,
    long: `Repite ${n} veces: 1 punto bajo en el siguiente punto, ${L.loop} cadenetas y salta ${skip === 1 ? '1 punto' : `${skip} puntos`}. Une con 1 punto deslizado en el primer punto bajo. Quedan ${n} arcos de cadenetas: en cada uno irá un pétalo.`,
  }))
  rounds.push({ shape: 'circle', elements: Array.from({ length: n }, () => [{ k: 'grp', n: 1, st: 'pb' }, { k: 'ch', n: L.loop }]).flat() })
  k.add('pb', n)
  k.add('cad', n * L.loop)
  r++
  rows.push(makeRow({
    id: `${prefix}${r}`, label: `V${r}`, count: n, tokens: null,
    text: `En cada arco: (${seqShort(L.petal)}). Une con 1 pd en el primer pb (${n} pétalos)`,
    long: `En cada arco de cadenetas teje un pétalo: ${seqLong(L.petal)}, todos dentro del mismo arco. Los puntos suben y bajan de alto y forman el pétalo redondeado. Al terminar los ${n} arcos, une con 1 punto deslizado en el primer punto bajo.`,
  }))
  rounds.push({ shape: 'circle', elements: Array.from({ length: n }, () => ({ k: 'grp', sts: L.petal })) })
  k.add('pd', 3)
  for (let i = 0; i < n; i++) k.seq(L.petal)
  const radius = flowerRadius(L, u)
  const anchors = Array.from({ length: n }, (_, i) => ({
    th: -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / n, r: radius, where: `en el punto del medio del pétalo ${i + 1}`,
  }))
  return { rows, rounds, eq: k.eq(), radius, anchors, centerRows: L.rounds }
}

export function loopFlower({ petals, diameter, gauge }) {
  const f = flowerRounds(petals, diameter, gauge)
  return {
    title: `Flor de ${petals} pétalos`,
    sections: [{
      id: 's1', title: 'Instrucciones',
      intro: 'Es la flor clásica: un centro en anillo, una vuelta de arcos de cadenetas y en cada arco un pétalo de puntos que suben y bajan de alto. El centro queda lindo en otro color: cambia de color al empezar los arcos.',
      rows: f.rows,
      outro: 'Final: corta la hebra y escóndela por detrás.',
    }],
    chart: { type: 'granny', rowIds: f.rows.map((r) => r.id), rounds: f.rounds, sides: 0 },
    size: `Medida aproximada: ${fmt(2 * f.radius)} cm de diámetro.`,
    meters: yarnMeters(f.eq, gauge),
  }
}

// ---------- Estrella y sol: puntas tejidas sobre cadenetas ----------

/** Puntos de una punta, desde la punta hacia la base (de bajos a altos). */
function spikeSeq(L, peak) {
  const top = HEIGHT[peak]
  return Array.from({ length: L }, (_, i) => stitchFor(1 + ((top - 1) * i) / Math.max(1, L - 1)))
}

/**
 * Vuelta de puntas: (cad L+1, desde la 2ª cad: seq; salta s; 1 pd en el siguiente) x n.
 * C = puntos de la vuelta anterior (múltiplo de n).
 */
function spikeRound({ id, label, n, C, L, peak, what = 'punta' }) {
  const seq = spikeSeq(L, peak)
  const skip = C / n - 1
  const whats = what === 'punta' ? 'puntas' : 'rayos'
  const row = makeRow({
    id, label, count: n, tokens: null,
    text: `${what === 'punta' ? 'Puntas' : 'Rayos'}: (cad ${L + 1}; desde la 2ª cad desde la aguja: ${seqShort(seq)}; salta ${skip} punto${skip === 1 ? '' : 's'} del centro, 1 pd en el siguiente) x${n} (${n} ${whats})`,
    long: `Repite ${n} veces: teje ${L + 1} cadenetas y baja por ellas, empezando en la segunda cadeneta desde la aguja, con un punto en cada cadeneta: ${seqLong(seq)}. Los puntos van de bajos a altos y forman la ${what}. Luego salta ${skip === 1 ? '1 punto' : `${skip} puntos`} del centro y haz 1 punto deslizado en el siguiente. El último punto deslizado va en el mismo punto donde empezaste. Tendrás ${n} ${whats}.`,
  })
  const chart = { shape: 'circle', elements: Array.from({ length: n }, () => [{ k: 'spike', sts: seq }, { k: 'grp', n: 1, st: 'pd' }]).flat() }
  return { row, chart, seq }
}

/** Vueltas de la estrella; devuelve también el radio y las puntas (para el granny). */
export function starRounds(n, diameter, gauge, prefix = 'r') {
  const u = unit(gauge)
  const R = diameter / 2
  // Centro: 2n pb, 2n pa o 2n pa + 4n pa, según el tamaño.
  const centers = [
    { st: 'pb', rounds: 1, rc: HEIGHT.pb / u.row },
    { st: 'pa', rounds: 1, rc: HEIGHT.pa / u.row },
    { st: 'pa', rounds: 2, rc: (2 * HEIGHT.pa) / u.row },
  ]
  let choice = centers[0]
  let L = 3
  for (const c of centers) {
    choice = c
    L = Math.round((R - c.rc) * u.st)
    if (L <= 6 + c.rounds * 2) break
  }
  L = Math.max(3, Math.min(10, L))
  const peak = L <= 3 ? 'pa' : L <= 4 ? 'pad' : 'pdd'
  const rows = []
  const rounds = []
  const k = counter()
  const C1 = 2 * n
  rows.push(makeRow({
    id: `${prefix}1`, label: 'V1', count: C1, tokens: null,
    text: choice.st === 'pb'
      ? `${C1} pb en un anillo mágico. Une con 1 pd en el primer pb (${C1})`
      : `En un anillo mágico: cad 3 (cuenta como 1 pa) y ${C1 - 1} pa. Une con 1 pd en la 3ª cad del inicio (${C1})`,
    long: choice.st === 'pb'
      ? `Haz un anillo mágico y teje dentro ${C1} puntos bajos. Tira de la hebra para cerrarlo y une con 1 punto deslizado en el primer punto.`
      : `Haz un anillo mágico. Teje 3 cadenetas (cuentan como el primer punto alto) y ${C1 - 1} puntos altos dentro del anillo. Ciérralo y une con 1 punto deslizado en la tercera cadeneta del inicio.`,
  }))
  rounds.push({ shape: 'circle', elements: Array.from({ length: C1 }, () => ({ k: 'grp', n: 1, st: choice.st })) })
  k.add(choice.st, C1)
  let C = C1
  if (choice.rounds > 1) {
    C = 2 * C1
    rows.push(makeRow({
      id: `${prefix}2`, label: 'V2', count: C, tokens: null,
      text: `cad 3 (cuenta como 1 pa), 1 pa en el mismo punto, 2 pa en cada punto. Une con 1 pd (${C})`,
      long: `Teje 3 cadenetas (cuentan como 1 punto alto) y 1 punto alto en el mismo punto. Haz 2 puntos altos en cada punto de la vuelta y une con 1 punto deslizado. Tendrás ${C} puntos altos.`,
    }))
    rounds.push({ shape: 'circle', elements: Array.from({ length: C1 }, () => ({ k: 'grp', n: 2, st: 'pa' })) })
    k.add('pa', C)
  }
  const sp = spikeRound({ id: `${prefix}${rows.length + 1}`, label: `V${rows.length + 1}`, n, C, L, peak })
  rows.push(sp.row)
  rounds.push(sp.chart)
  for (let i = 0; i < n; i++) k.seq(sp.seq)
  k.add('cad', n * (L + 1))
  k.add('pd', n)
  const radius = choice.rc + L / u.st
  const anchors = Array.from({ length: n }, (_, i) => ({
    th: -Math.PI / 2 + (i * 2 * Math.PI) / n, r: radius, where: `en la cad de la punta ${i + 1}`,
  }))
  return { rows, rounds, eq: k.eq(), radius, anchors }
}

export function chainStar({ points, diameter, gauge }) {
  const s = starRounds(points, diameter, gauge)
  return {
    title: `Estrella de ${points} puntas`,
    sections: [{
      id: 's1', title: 'Instrucciones',
      intro: 'Se teje el centro en un anillo y después, en la misma vuelta, cada punta: unas cadenetas y, bajando por ellas, puntos cada vez más altos.',
      rows: s.rows,
      outro: 'Final: corta la hebra y escóndela. Si quieres las puntas más marcadas, plancha la estrella al vapor sin apoyar la plancha.',
    }],
    chart: { type: 'granny', rowIds: s.rows.map((r) => r.id), rounds: s.rounds, sides: 0 },
    size: `Medida aproximada: ${fmt(2 * s.radius)} cm de punta a punta.`,
    meters: yarnMeters(s.eq, gauge),
  }
}

/** Sol: círculo en punto alto y una vuelta de 12 rayos sobre cadenetas. */
export function chainSun({ diameter, gauge }) {
  const u = unit(gauge)
  const L = diameter > 9 ? 5 : diameter > 6 ? 4 : 3
  const rc = Math.max(u.h('pa'), diameter / 2 - L / u.st)
  const R = Math.max(1, Math.round(rc / u.h('pa')))
  const c = circleRounds(R)
  const n = 12
  const sp = spikeRound({ id: `r${R + 1}`, label: `V${R + 1}`, n, C: 12 * R, L, peak: L <= 3 ? 'pa' : L === 4 ? 'pad' : 'pdd', what: 'rayo' })
  const k = counter()
  for (let i = 0; i < n; i++) k.seq(sp.seq)
  k.add('cad', n * (L + 1))
  const rows = [...c.rows, sp.row]
  return {
    title: 'Sol',
    sections: [{
      id: 's1', title: 'Instrucciones',
      intro: 'Primero se teje el centro en punto alto y al final, en la misma pieza, los 12 rayos. Queda lindo con el centro amarillo y los rayos en naranja: cambia de color al empezar la última vuelta.',
      rows,
      outro: 'Final: corta la hebra y escóndela por detrás.',
    }],
    chart: { type: 'granny', rowIds: rows.map((r) => r.id), rounds: [...c.rounds, sp.chart], sides: 0 },
    size: `Medida aproximada: ${fmt(2 * (R * u.h('pa') + L / u.st))} cm de punta a punta (el centro mide ${fmt(2 * R * u.h('pa'))} cm).`,
    meters: yarnMeters(c.eq + k.eq(), gauge),
  }
}

// ---------- Mariposa en anillo ----------

const BUTTERFLY = [
  { big: { ch: 3, st: 'pad', n: 3 }, small: { ch: 2, st: 'pa', n: 3 }, edge: 0 },
  { big: { ch: 4, st: 'pdd', n: 4 }, small: { ch: 3, st: 'pad', n: 4 }, edge: 0 },
  { big: { ch: 4, st: 'pdd', n: 4 }, small: { ch: 3, st: 'pad', n: 4 }, edge: 1 },
  { big: { ch: 4, st: 'pdd', n: 5 }, small: { ch: 3, st: 'pad', n: 5 }, edge: 2 },
]

export function butterfly({ width, gauge }) {
  const u = unit(gauge)
  const spanOf = (b) => 2 * (HEIGHT[b.big.st] + 0.6 + b.edge) / u.row
  const B = BUTTERFLY.reduce((best, b) => (Math.abs(spanOf(b) - width) < Math.abs(spanOf(best) - width) ? b : best), BUTTERFLY[0])
  const wing = (w) => `(cad ${w.ch}, ${w.n} ${w.st}, cad ${w.ch}, 1 pd en el anillo)`
  const wingLong = (w) => `${w.ch} cadenetas, ${stName(w.st, w.n)}, ${w.ch} cadenetas y 1 punto deslizado en el anillo`
  const rows = [makeRow({
    id: 'r1', label: 'V1', count: 4, tokens: null,
    text: `En un anillo mágico: ${wing(B.big)} x2, ${wing(B.small)} x2. Tira fuerte de la hebra para cerrar el anillo (4 alas)`,
    long: `Haz un anillo mágico. Las alas grandes: 2 veces seguidas, ${wingLong(B.big)}. Las alas chicas: 2 veces seguidas, ${wingLong(B.small)}. Tira fuerte de la hebra para cerrar el anillo: las alas grandes quedan juntas arriba y las chicas abajo.`,
  })]
  const k = counter()
  k.add(B.big.st, 2 * B.big.n)
  k.add(B.small.st, 2 * B.small.n)
  k.add('cad', 4 * B.big.ch + 4 * B.small.ch)
  k.add('pd', 4)
  const wingEls = (w) => [{ k: 'ch', n: w.ch }, { k: 'grp', n: w.n, st: w.st }, { k: 'ch', n: w.ch }, { k: 'grp', n: 1, st: 'pd' }]
  const rounds = [{ shape: 'butterfly', rot: -Math.PI / 2, elements: [...wingEls(B.big), ...wingEls(B.big), ...wingEls(B.small), ...wingEls(B.small)] }]
  for (let e = 1; e <= B.edge; e++) {
    const per = 2 * (B.big.n + B.small.n + B.big.ch * 2 + B.small.ch * 2) + 6 * e
    rows.push(makeRow({
      id: `r${e + 1}`, label: `V${e + 1}`, count: per, tokens: null,
      text: `${e === 1 ? 'Si quieres, cambia de color. ' : ''}cad 1, alrededor de cada ala: 1 pb en cada cad y en cada punto, con 2 pb en cada uno de los puntos del medio del ala; 1 pd en el centro entre ala y ala. Une con 1 pd (unos ${per} pb)`,
      long: `${e === 1 ? 'Esta vuelta hace un borde: queda muy linda en otro color. ' : ''}Teje 1 cadeneta y rodea cada ala con puntos bajos: 1 en cada cadeneta y en cada punto, y 2 puntos bajos en cada uno de los puntos del medio del ala para que se mantenga redonda. Entre un ala y la siguiente, haz 1 punto deslizado en el centro. Une con 1 punto deslizado al primer punto.`,
    }))
    // Cada ala se rodea de pb; entre ala y ala, un pd.
    rounds.push({
      shape: 'butterfly', rot: -Math.PI / 2,
      elements: Array.from({ length: 4 }, (_, w) => {
        const W = w < 2 ? B.big : B.small
        return [...Array.from({ length: W.n + 2 * W.ch + 2 * e }, () => ({ k: 'grp', n: 1, st: 'pb' })), { k: 'grp', n: 1, st: 'pd' }]
      }).flat(),
    })
    k.add('pb', per)
  }
  return {
    title: 'Mariposa',
    sections: [{
      id: 's1', title: 'Instrucciones',
      intro: 'Se teje entera en un anillo mágico: dos alas grandes de puntos altos dobles (o triples) y dos chicas. Al cerrar el anillo se forma la mariposa.',
      rows,
      outro: 'Cuerpo y antenas: con una hebra negra o café, envuelve el centro de la mariposa varias veces de arriba abajo, bien apretado. Anuda atrás, saca las dos puntas por arriba, córtalas a 2 cm y haz un nudito en cada una: son las antenas.',
    }],
    chart: { type: 'granny', rowIds: rows.map((r) => r.id), rounds, sides: 0 },
    size: `Medida aproximada: ${fmt(spanOf(B))} cm de ancho (de ala a ala).`,
    meters: yarnMeters(k.eq() + 20, gauge),
  }
}

// ---------- Figura al centro de un granny square ----------

/** Radio del contorno formado por las cadenetas entre puntos de apoyo, en el ángulo th. */
function bridgeRadius(pts, th) {
  const dx = Math.cos(th)
  const dy = Math.sin(th)
  let best = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % pts.length]
    // Intersección del rayo (t·d) con el segmento a→b.
    const ex = b.x - a.x
    const ey = b.y - a.y
    const den = dx * ey - dy * ex
    if (Math.abs(den) < 1e-9) continue
    const t = (a.x * ey - a.y * ex) / den
    const s = (a.x * dy - a.y * dx) / den
    if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) best = Math.max(best, t)
  }
  return best
}

// Ángulos medidos desde arriba (las 12 en punto), en el sentido de las agujas del reloj.
const angleNorm = (th) => {
  let a = (th + Math.PI / 2) % (2 * Math.PI)
  if (a < 0) a += 2 * Math.PI
  return a
}

/**
 * Vueltas que convierten una figura en un cuadrado granny.
 * anchors: puntos del borde de la figura [{th, r (cm), where}].
 * Devuelve las dos vueltas (puente de cadenetas y vuelta que cuadra) y los grupos por lado.
 */
export function squareAround({ anchors, gauge, first, prefix = 'r' }) {
  const u = unit(gauge)
  const pts = anchors.map((a) => ({ ...a, x: a.r * Math.cos(a.th), y: a.r * Math.sin(a.th), a: angleNorm(a.th) }))
    .sort((p, q) => p.a - q.a)
  const n = pts.length
  // Vuelta puente: 1 pb en cada punto de apoyo y cadenetas tirantes entre ellos.
  const L = pts.map((p, i) => {
    const q = pts[(i + 1) % n]
    return Math.max(2, Math.round(Math.hypot(q.x - p.x, q.y - p.y) * u.st * 1.1))
  })
  const k = counter()
  k.add('pb', n)
  k.add('cad', L.reduce((a, b) => a + b, 0))
  const bridgeText = pts.map((p, i) => `1 pb ${p.where}, cad ${L[i]}`).join('; ')
  const rows = [makeRow({
    id: `${prefix}${first}`, label: `V${first}`, count: n, tokens: null,
    text: `Une el hilo ${pts[0].where.replace(/^en /, 'en ')}. ${bridgeText}. Une con 1 pd en el primer pb (${n} arcos)`,
    long: `Esta vuelta rodea la figura con cadenetas. Une el hilo con 1 punto bajo ${pts[0].where}. Luego, siguiendo alrededor: ${pts.map((p, i) => `${i ? `1 punto bajo ${p.where} y ` : ''}${L[i]} cadenetas`).join('; ')}. Une con 1 punto deslizado en el primer punto bajo. Las cadenetas quedan tirantes y forman ${n} arcos.`,
  })]
  const rounds = [{ shape: 'circle', elements: pts.map((p, i) => [{ k: 'grp', n: 1, st: 'pb' }, { k: 'ch', n: L[i] }]).flat() }]

  // Vuelta que cuadra: esquinas (3 X, cad 2, 3 X) a 45° y grupos de 3 X en los lados.
  let maxR = 0
  for (let i = 0; i < 360; i += 2) {
    const th = (i * Math.PI) / 180
    maxR = Math.max(maxR, bridgeRadius(pts, th) * Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))))
  }
  const a = maxR + 0.55 * u.h('pa') // medio lado del cuadrado
  const sq = (th) => a / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th)))
  const corners = [-Math.PI / 4, Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4]
  const arcOf = (th) => {
    const t = angleNorm(th)
    for (let i = 0; i < n; i++) {
      const s = pts[i].a
      const e = i + 1 < n ? pts[i + 1].a : pts[0].a + 2 * Math.PI
      const tt = t < s ? t + 2 * Math.PI : t
      if (tt >= s && tt < e) return i
    }
    return 0
  }
  // Alto que necesita un grupo: el hueco medio entre las cadenetas y el borde del cuadrado,
  // tomado a lo ancho del grupo (unos 3 puntos), no en un solo punto.
  const groupStitch = (th) => {
    const d = 1.6 / u.st / Math.max(0.5, sq(th))
    const gaps = [-d, 0, d].map((o) => sq(th + o) - bridgeRadius(pts, th + o))
    const gap = gaps.reduce((acc, v) => acc + v, 0) / gaps.length
    return stitchFor(Math.max(HEIGHT.mpa, gap * u.row + 0.6), TALL)
  }
  // Suaviza: dos grupos vecinos no se llevan más de un alto de diferencia, así el borde queda parejo.
  const smooth = (list) => {
    const sorted = [...list].sort((p, q) => angleNorm(p.th) - angleNorm(q.th))
    const lv = sorted.map((it) => TALL.indexOf(it.st))
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < lv.length; i++) {
        const j = (i + 1) % lv.length
        if (lv[i] - lv[j] > 1) lv[j] = lv[i] - 1
        if (lv[j] - lv[i] > 1) lv[i] = lv[j] - 1
      }
    }
    sorted.forEach((it, i) => { it.st = TALL[lv[i]] })
  }
  let s0 = Math.max(1, Math.round((2 * a * u.st) / 4.2) - 1)
  let items
  for (let tries = 0; tries < 6; tries++, s0++) {
    items = []
    corners.forEach((c, ci) => {
      items.push({ th: c, corner: true, st: groupStitch(c), side: ci })
      for (let j = 1; j <= s0; j++) {
        // Posiciones parejas a lo largo del lado, de esta esquina a la siguiente.
        const t = j / (s0 + 1)
        const p0 = { x: Math.cos(c) * sq(c), y: Math.sin(c) * sq(c) }
        const c2 = corners[(ci + 1) % 4]
        const p1 = { x: Math.cos(c2) * sq(c2), y: Math.sin(c2) * sq(c2) }
        const th = Math.atan2(p0.y + (p1.y - p0.y) * t, p0.x + (p1.x - p0.x) * t)
        items.push({ th, corner: false, st: groupStitch(th), side: ci })
      }
    })
    const used = new Set(items.map((it) => arcOf(it.th)))
    if (used.size === n) break
  }
  smooth(items)
  items.forEach((it) => { it.arc = arcOf(it.th) })
  // Orden de trabajo: por arcos, desde el primero, y dentro de cada arco por ángulo.
  const order = [...items].sort((p, q) => (p.arc - q.arc) || (((angleNorm(p.th) - pts[p.arc].a + 4 * Math.PI) % (2 * Math.PI)) - ((angleNorm(q.th) - pts[q.arc].a + 4 * Math.PI) % (2 * Math.PI))))
  const grp = (it) => (it.corner ? `(3 ${it.st}, cad 2, 3 ${it.st})` : `3 ${it.st}`)
  const grpLong = (it) => (it.corner
    ? `una esquina: ${stName(it.st, 3)}, 2 cadenetas y otros 3`
    : stName(it.st, 3))
  const byArc = Array.from({ length: n }, (_, i) => order.filter((it) => it.arc === i))
  const sqText = byArc.map((list, i) => `arco ${i + 1}: ${list.map((it) => `${grp(it)}, cad 1`).join(', ') || 'pasa con 1 pd'}`).join('; ')
  const sqLong = byArc.map((list, i) => `en el arco ${i + 1}, ${list.map((it) => `${grpLong(it)} y 1 cadeneta`).join('; luego ') || 'nada (pásalo con 1 punto deslizado)'}`).join('. ')
  const groups = items.length
  const stCount = items.reduce((acc, it) => acc + (it.corner ? 6 : 3), 0)
  rows.push(makeRow({
    id: `${prefix}${first + 1}`, label: `V${first + 1}`, count: stCount, tokens: null,
    text: `Esta vuelta cuadra la figura; todos los grupos van dentro de los arcos de cadenetas. pd hasta el primer arco, cad 1 (no cuenta). ${sqText}. Une con 1 pd en el primer punto (4 esquinas y ${s0} grupos en cada lado)`,
    long: `Esta vuelta convierte la figura en un cuadrado: donde la figura está más lejos del borde van puntos más altos (pad o pdd) y donde está más cerca, más bajos. Todo se teje dentro de los arcos de cadenetas, no en los puntos. Haz puntos deslizados hasta el primer arco y 1 cadeneta (no cuenta como punto). ${sqLong}. Une con 1 punto deslizado al primer punto. Tendrás 4 esquinas y ${s0} grupos en cada lado. Es normal que el cuadrado quede algo torcido: se empareja con las vueltas siguientes y con un buen planchado al vapor.`,
  }))
  items.forEach((it) => { k.add(it.st, it.corner ? 6 : 3); k.add('cad', it.corner ? 3 : 1) })
  const bySide = [0, 1, 2, 3].map((si) => items.filter((it) => it.side === si))
  rounds.push({
    shape: 4,
    elements: bySide.map((list) => list.flatMap((it) => (it.corner
      ? [{ k: 'grp', n: 3, st: it.st }, { k: 'ch', n: 2, corner: true }, { k: 'grp', n: 3, st: it.st }, { k: 'ch', n: 1 }]
      : [{ k: 'grp', n: 3, st: it.st }, { k: 'ch', n: 1 }]))).flat(),
  })
  return { rows, rounds, eq: k.eq(), sideGroups: s0, half: a + u.h('pa') * 0.9, groups }
}
