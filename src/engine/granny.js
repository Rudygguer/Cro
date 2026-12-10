// Granny: figuras caladas tejidas con grupos de 3 puntos altos (pa) separados por cadenetas.
// Cuadrado clásico, triángulo, hexágono, círculo y "círculo en el cuadrado", con mantas de varios cuadros.
import { perCm, yarnMeters } from './gauge.js'
import { makeRow, fmt } from './builder.js'
import { starRounds, flowerRounds, heartRounds, squareAround } from './motifs.js'
import { BORDERS } from './motifs2.js'

/** Altura de una vuelta de pa, en cm (un pa mide unas 2,3 vueltas de pb). */
const roundHeight = (gauge) => 2.3 / perCm(gauge).row

export const GRANNY_SHAPES = {
  cuadrado: { name: 'Granny square', sides: 4, corner: 2 },
  triangulo: { name: 'Triángulo granny', sides: 3, corner: 3 },
  hexagono: { name: 'Hexágono granny', sides: 6, corner: 2 },
  circulo: { name: 'Círculo granny', sides: 6, corner: 1, round: true },
}

/** Vueltas que hacen falta para un ancho dado. */
export function grannyRounds(width, gauge) {
  return Math.max(1, Math.min(40, Math.round((width / (roundHeight(gauge) * 0.9) - 0.5) / 2)))
}
const widthOf = (rounds, gauge) => (2 * rounds + 0.5) * roundHeight(gauge) * 0.9

// ----- Texto de cada vuelta -----
// Una vuelta es una lista de "acciones", una por espacio de la vuelta anterior:
//   S = 3 pa en el espacio; D = (3 pa, cad c, 3 pa) en el espacio (esquina o aumento).
const act = {
  S: (st) => `3 ${st} en el siguiente esp`,
  D: (st, c) => `(3 ${st}, cad ${c}, 3 ${st}) en el siguiente esp`,
}
const actLong = {
  S: (st) => `3 ${st === 'pad' ? 'puntos altos dobles' : 'puntos altos'} en el siguiente espacio`,
  D: (st, c) => `en el siguiente espacio, 3 ${st === 'pad' ? 'puntos altos dobles' : 'puntos altos'}, ${c} cadeneta${c > 1 ? 's' : ''} y otros 3 (es una esquina o un aumento)`,
}

/** Bloque que se repite: acciones seguidas cada una de "cad 1", con las S seguidas agrupadas. */
function blockText(block, c, st, long) {
  const parts = []
  for (let i = 0; i < block.length;) {
    let j = i
    while (j < block.length && block[j].a === block[i].a && block[i].a === 'S') j++
    const a = block[i]
    const n = Math.max(1, j - i)
    if (long) {
      const one = `${a.a === 'S' ? actLong.S(a.st || st) : actLong.D(a.st || st, c)} y 1 cadeneta`
      parts.push(n > 1 ? `${n} veces: ${one}` : one)
    } else {
      const one = `${a.a === 'S' ? act.S(a.st || st) : act.D(a.st || st, c)}, cad 1`
      parts.push(n > 1 ? `(${one}) x${n}` : one)
    }
    i = a.a === 'S' ? j : i + 1
  }
  return parts.join(long ? '; luego ' : ', ')
}

const elementsOf = (block, c) => block.flatMap((x) => (x.a === 'S'
  ? [{ k: 'grp', n: 3, st: x.st || 'pa' }, { k: 'ch', n: 1 }]
  : [{ k: 'grp', n: 3, st: x.st || 'pa' }, { k: 'ch', n: c, corner: true }, { k: 'grp', n: 3, st: x.st || 'pa' }, { k: 'ch', n: 1 }]))

/**
 * Patrón granny. shape: cuadrado | triangulo | hexagono | circulo.
 * center: 'clasico' o 'circulo' (círculo en el cuadrado, solo para el cuadrado).
 * colors: 'uno' | 'alterna' | 'cada' | 'centro'.
 */
export const FIGURE_CENTERS = {
  estrella: 'Estrella',
  flor: 'Flor',
  corazon: 'Corazón',
}

/** Figura del centro (estrella, flor o corazón) con sus vueltas y sus puntos de apoyo. */
function figureCenter(center, points, width, gauge) {
  const d = width * 0.55
  if (center === 'estrella') return { name: `estrella de ${points} puntas`, ...starRounds(points, d, gauge) }
  if (center === 'flor') return { name: `flor de ${points} pétalos`, ...flowerRounds(points, d, gauge) }
  const hpa = 2.3 / perCm(gauge).row
  const R = Math.max(1, 1 + Math.round((width * 0.5 - 2.4 * hpa) / (2 * hpa)))
  return { name: 'corazón', ...heartRounds(R, gauge) }
}

export const JOINS = {
  cosido: 'Cosidos con aguja lanera',
  pb: 'Unidos con una vuelta de punto bajo',
  marcha: 'Unidos sobre la marcha (join-as-you-go)',
}

export function granny({ shape = 'cuadrado', width = 10, rounds: wanted, gauge, center = 'clasico', points = 5, colors = 'uno', cols = 1, rows = 1, join = 'cosido', border = 'ninguno' }) {
  const def = GRANNY_SHAPES[shape] || GRANNY_SHAPES.cuadrado
  const N = def.sides
  const c = def.corner
  const inSquare = shape === 'cuadrado' && center === 'circulo'
  const fig = shape === 'cuadrado' && FIGURE_CENTERS[center] ? figureCenter(center, Number(points) || 5, width, gauge) : null
  const around = fig ? squareAround({ anchors: fig.anchors, gauge, first: fig.rows.length + 1 }) : null
  const figRounds = fig ? fig.rows.length + 2 : 0
  const extraFig = fig ? Math.max(0, Math.round((width / 2 - around.half) / (roundHeight(gauge) * 0.9))) : 0
  const R = fig ? figRounds + extraFig : Math.max(inSquare ? 4 : 1, wanted || grannyRounds(width, gauge))
  let extraEq = 0
  const list = []
  const chartRounds = []
  let pa = 0
  let pad = 0
  let ch = 0

  const colorOf = (r) => {
    if (colors === 'alterna') return (r - 1) % 2
    if (colors === 'cada') return r - 1
    if (colors === 'centro') return fig ? (r <= fig.rows.length ? 0 : 1) : inSquare ? (r <= 3 ? 0 : 1) : (r === 1 ? 0 : 1)
    return 0
  }
  const nColors = colors === 'uno' ? 1 : colors === 'cada' ? R : 2
  const perColor = Array.from({ length: nColors }, () => 0)

  const push = ({ text, long, count, elements, shapeOf, counts }) => {
    const r = list.length + 1
    const col = colorOf(r)
    const prev = r > 1 ? colorOf(r - 1) : null
    const notes = []
    if (nColors > 1 && (r === 1 || col !== prev)) notes.push(r === 1 ? `Empieza con el color ${col + 1}.` : `Cambia al color ${col + 1}: corta la hebra anterior y empieza esta vuelta en un espacio${def.round ? '' : ' de esquina'}.`)
    list.push(makeRow({ id: `r${r}`, label: `V${r}`, text, long, count, tokens: null, notes }))
    chartRounds.push({ shape: shapeOf, elements })
    pa += counts.pa || 0
    pad += counts.pad || 0
    ch += counts.ch || 0
    perColor[col] += (counts.pa || 0) * 2.2 + (counts.pad || 0) * 3 + (counts.ch || 0) * 0.6
  }
  const moveTo = (r) => (nColors > 1 && colorOf(r) !== colorOf(r - 1)
    ? 'Con el color nuevo, empieza en un esp de esquina'
    : 'Haz pd hasta llegar al siguiente esp de esquina')

  if (fig) {
    // La figura, la vuelta de cadenetas que la rodea y la vuelta que la cuadra.
    const all = [...fig.rows, ...around.rows]
    const charts = [...fig.rounds, ...around.rounds]
    all.forEach((row, i) => {
      const r = list.length + 1
      const col = colorOf(r)
      const notes = [...(row.notes || [])]
      if (nColors > 1 && (r === 1 || col !== colorOf(r - 1))) notes.push(r === 1 ? `Empieza con el color ${col + 1}.` : `Cambia al color ${col + 1}: corta la hebra anterior y une el color nuevo al empezar esta vuelta.`)
      list.push({ ...row, id: `r${r}`, label: `V${r}`, notes })
      chartRounds.push(charts[i])
    })
    const eqFig = fig.eq + around.eq
    extraEq += eqFig
    const share = eqFig / all.length
    all.forEach((_, i) => { perColor[colorOf(i + 1)] += share })
  } else if (inSquare) {
    push({
      text: 'En un anillo mágico: cad 3 (cuenta como 1 pa), 11 pa. Cierra con 1 pd en la 3ª cad del inicio (12 pa)',
      long: 'Haz un anillo mágico. Teje 3 cadenetas (cuentan como el primer punto alto) y 11 puntos altos dentro del anillo. Cierra el anillo tirando de la hebra y une con 1 punto deslizado en la tercera cadeneta del inicio. Tendrás 12 puntos altos.',
      count: 12, shapeOf: 'circle', counts: { pa: 12, ch: 3 },
      elements: Array.from({ length: 12 }, () => ({ k: 'grp', n: 1, st: 'pa' })),
    })
    push({
      text: 'cad 3 (cuenta como 1 pa), 1 pa en el mismo punto, 2 pa en cada punto. Cierra con 1 pd (24 pa)',
      long: 'Teje 3 cadenetas (cuentan como 1 punto alto) y 1 punto alto en el mismo punto. Luego haz 2 puntos altos en cada punto de la vuelta. Quedan 12 parejas de puntos altos. Cierra con 1 punto deslizado. Tendrás 24 puntos altos.',
      count: 24, shapeOf: 'circle', counts: { pa: 24, ch: 3 },
      elements: Array.from({ length: 12 }, () => ({ k: 'grp', n: 2, st: 'pa' })),
    })
    push({
      text: 'pd hasta el primer espacio entre parejas, cad 3 (cuenta como 1 pa), 2 pa en el mismo esp, 3 pa en cada esp entre parejas. Cierra con 1 pd (36 pa)',
      long: 'Haz puntos deslizados hasta el primer hueco entre dos parejas. Teje 3 cadenetas (cuentan como 1 punto alto) y 2 puntos altos en ese hueco. Luego haz 3 puntos altos en cada hueco entre parejas, hasta dar la vuelta. Cierra con 1 punto deslizado. Tendrás 12 grupos de 3 puntos altos (36).',
      count: 36, shapeOf: 'circle', counts: { pa: 36, ch: 3 },
      elements: Array.from({ length: 12 }, () => ({ k: 'grp', n: 3, st: 'pa' })),
    })
    // Vuelta para cuadrar: esquinas en pad, lados en pa.
    const block = [{ a: 'D', st: 'pad' }, { a: 'S' }, { a: 'S' }]
    push({
      text: `pd hasta el primer esp entre grupos, cad 4 (cuenta como 1 pad). Repite 4 veces: ${blockText(block, 2, 'pa')} (en la primera vez, la cad 4 reemplaza al primer pad). Cierra con 1 pd en la 4ª cad del inicio (24 pad y 24 pa)`,
      long: `Esta vuelta convierte el círculo en cuadrado. Haz puntos deslizados hasta el primer hueco entre grupos y teje 4 cadenetas (cuentan como 1 punto alto doble). Repite 4 veces: ${blockText(block, 2, 'pa', true)}. En la primera repetición, las 4 cadenetas reemplazan al primer punto alto doble. Cierra con 1 punto deslizado. Tendrás 4 esquinas y 2 grupos en cada lado.`,
      count: 48, shapeOf: 4, counts: { pad: 24, pa: 24, ch: 4 + 4 * 2 + 12 },
      elements: Array.from({ length: 4 }, () => elementsOf(block, 2)).flat(),
    })
  } else {
    const ring = shape === 'circulo' ? 1 : c
    push({
      text: `En un anillo mágico: cad 3 (cuenta como 1 pa), 2 pa, cad ${ring}, (3 pa, cad ${ring}) x${N - 1}. Cierra con 1 pd en la 3ª cad del inicio (${3 * N} pa)`,
      long: `Haz un anillo mágico. Teje 3 cadenetas (cuentan como el primer punto alto) y 2 puntos altos dentro del anillo: es el primer grupo. Haz ${ring} cadeneta${ring > 1 ? 's' : ''}${shape !== 'circulo' ? ' (será una esquina)' : ''}. Repite ${N - 1} veces más: 3 puntos altos en el anillo y ${ring} cadeneta${ring > 1 ? 's' : ''}. Cierra el anillo tirando de la hebra y une con 1 punto deslizado en la tercera cadeneta del inicio. Tendrás ${N} grupos.`,
      count: 3 * N, shapeOf: def.round ? 'circle' : N, counts: { pa: 3 * N, ch: 3 + N * ring },
      elements: Array.from({ length: N }, () => [{ k: 'grp', n: 3, st: 'pa' }, { k: 'ch', n: ring, corner: true }]).flat(),
    })
  }

  const first = list.length + 1
  for (let r = first; r <= R; r++) {
    const s = fig ? around.sideGroups + (r - first) : r - 2 // grupos sueltos en cada lado
    let block
    if (def.round && s > 0) {
      // En el círculo los aumentos se van corriendo para que quede redondo.
      const a = r % 2 === 0 ? Math.floor(s / 2) : 0
      block = [...Array.from({ length: a }, () => ({ a: 'S' })), { a: 'D' }, ...Array.from({ length: s - a }, () => ({ a: 'S' }))]
    } else {
      block = [{ a: 'D' }, ...Array.from({ length: s }, () => ({ a: 'S' }))]
    }
    const groups = N * r
    const cc = def.round ? 1 : c
    const where = def.round ? 'Haz pd hasta llegar al primer esp' : moveTo(r)
    const whereLong = where
      .replace('Haz pd', 'Haz puntos deslizados')
      .replace(/\besp\b/, 'espacio')
    push({
      text: `${where}. cad 3 (cuenta como 1 pa). Repite ${N} veces: ${blockText(block, cc, 'pa')}. En la primera vez, la cad 3 reemplaza al primer pa. Cierra con 1 pd en la 3ª cad del inicio (${3 * groups} pa)`,
      long: `${whereLong}. Teje 3 cadenetas (cuentan como el primer punto alto). Luego repite ${N} veces: ${blockText(block, cc, 'pa', true)}. En la primera repetición, las 3 cadenetas reemplazan al primer punto alto. Cierra con 1 punto deslizado en la tercera cadeneta del inicio. Tendrás ${groups} grupos de 3 puntos altos.`,
      count: 3 * groups,
      shapeOf: def.round ? 'circle' : N,
      counts: { pa: 3 * groups, ch: 3 + N * (cc + s + 1) },
      elements: Array.from({ length: N }, () => elementsOf(block, cc)).flat(),
    })
  }

  const w = fig ? 2 * around.half + 2 * extraFig * roundHeight(gauge) * 0.9 : widthOf(R, gauge)
  const pieces = Math.max(1, cols * rows)
  const eq = pa * 2.2 + pad * 3 + ch * 0.6 + extraEq
  const title = fig ? `Granny square con ${fig.name}` : inSquare ? 'Círculo en el cuadrado (granny)' : def.name
  const what = shape === 'circulo' ? 'de diámetro' : shape === 'cuadrado' ? 'de lado' : 'de ancho'
  const sections = [{
    id: 's1',
    title: pieces > 1 ? `${title} (haz ${pieces})` : 'Instrucciones',
    repeat: pieces > 1 ? pieces : undefined,
    intro: [
      fig ? `Primero se teje la ${fig.name} del centro; después una vuelta de cadenetas la rodea y la siguiente, con puntos de distinto alto, la vuelve cuadrada. Desde ahí siguen las vueltas granny de siempre.` : '',
      'Se teje desde el centro en vueltas cerradas, sin girar. Los grupos de 3 puntos altos van siempre en los espacios (huecos) de la vuelta anterior, nunca en los puntos.',
      'esp = espacio: el hueco que dejan las cadenetas o el que queda entre dos grupos.',
      nColors > 1 ? `Al cambiar de color, corta la hebra dejando unos 10 cm y empieza el color nuevo directo en un espacio${def.round ? '' : ' de esquina'}; luego esconde las hebras.` : '',
    ].filter(Boolean).join(' '),
    rows: list,
    outro: pieces > 1 ? 'Corta la hebra dejando unos 40 cm para unir los cuadros.' : 'Final: corta la hebra, pásala por el último lazo y escóndela por dentro de los puntos.',
  }]
  const colorList = nColors > 1
    ? perColor.map((v, i) => ({ name: `color ${i + 1}`, meters: yarnMeters(v * pieces, gauge) }))
    : null
  // Unión de los cuadros y borde final.
  const B = BORDERS[border] && BORDERS[border].m ? BORDERS[border] : null
  const perim = pieces > 1 ? 2 * (cols + rows) * w : N * w
  const borderStitches = B ? Math.round(perim * perCm(gauge).st) : 0
  const borderEq = B ? (borderStitches / B.m) * B.eq + borderStitches * 0.2 : 0
  const borderSteps = B ? [
    `Borde (${B.name.toLowerCase()}): une el hilo en una esquina${pieces > 1 ? ' de la manta' : ''}. cad 1 y, por todo el contorno, ${B.m === 1 ? `${B.short} en cada punto y en cada espacio` : `repite: ${B.short}`}. En cada esquina haz 3 pb en el espacio de la esquina. Si al llegar a una esquina te sobran puntos, haz 1 pb en cada uno. Une con 1 pd y esconde la hebra.`,
    ...(B.note ? [B.note] : []),
  ] : []
  const joinCount = pieces > 1 ? (cols - 1) * rows + (rows - 1) * cols : 0
  const joinEq = join === 'cosido' ? joinCount * w * perCm(gauge).st * 0.8 : join === 'pb' ? joinCount * w * perCm(gauge).st * 1.2 : 0
  const joinSteps = pieces <= 1 ? [] : join === 'marcha' ? [
    `Teje el primer cuadro completo. Desde el segundo, la última vuelta de cada cuadro se une al vecino mientras la tejes: acomódalos en ${rows} filas de ${cols}.`,
    'En el lado que se une, cada vez que el patrón diga "cad 1" entre grupos, haz en cambio: 1 pd en el espacio de enfrente del cuadro vecino. Así los dos cuadros quedan pegados.',
    'En las esquinas que se unen, en lugar de "cad 2" haz: cad 1, 1 pd en el espacio de la esquina del vecino, cad 1. Cuando se juntan 4 esquinas, haz el pd en el mismo punto donde se unieron las anteriores.',
    'Teje los cuadros fila por fila, de izquierda a derecha: el primero de cada fila se une solo arriba; los demás, a la izquierda y arriba.',
  ] : join === 'pb' ? [
    `Acomoda los ${pieces} cuadros en ${rows} filas de ${cols}, como quieras que se vean los colores.`,
    'Pon dos cuadros juntos, con los lados del revés hacia adentro (lo bonito hacia afuera). Une el hilo en una esquina tomando las dos capas y teje 1 pb en cada punto y en cada espacio, atravesando los dos cuadros. Queda un cordoncito en relieve.',
    'Primero une los cuadros de cada fila; después une las filas entre sí con el mismo método, cuidando que las esquinas coincidan.',
  ] : [
    `Acomoda los ${pieces} cuadros en ${rows} filas de ${cols}, como quieras que se vean los colores.`,
    'Pon dos cuadros lado a lado, con lo bonito hacia arriba. Con la hebra larga y la aguja lanera, cóselos por la hebra de atrás de cada punto (el punto colchonero): la costura queda plana y casi no se ve.',
    'Primero une todos los cuadros de cada fila; después une las filas entre sí, cuidando que las esquinas coincidan.',
  ]
  const assembly = joinSteps.length || borderSteps.length ? [...joinSteps, ...borderSteps] : null
  if (pieces > 1 && join === 'marcha') sections[0].outro = 'Corta la hebra y escóndela. En los cuadros que se unen a otros, la última vuelta se teje uniéndola (mira el armado).'
  return {
    title: pieces > 1 ? `Manta de ${title.toLowerCase()}` : title,
    sections,
    chart: { type: 'granny', rowIds: list.map((r) => r.id), rounds: chartRounds, sides: N },
    size: pieces > 1
      ? `Cada pieza mide unos ${fmt(w)} cm ${what}. La manta de ${cols} × ${rows} medirá unos ${fmt(w * cols)} × ${fmt(w * rows)} cm.`
      : `Medida aproximada: ${fmt(w)} cm ${what}, con ${R} vuelta${R > 1 ? 's' : ''}.`,
    meters: yarnMeters(eq * pieces + joinEq + borderEq, gauge),
    colors: colorList,
    assembly,
    granny: true,
  }
}
