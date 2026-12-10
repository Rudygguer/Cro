// Más figuras planas: nube, sol, arcoíris y las que salen de una silueta (luna, gota, pez, ala).
import * as flat from './flat.js'
import { yarnMeters } from './gauge.js'
import { makeRow, fmt } from './builder.js'
import { silhouette, SILHOUETTES } from './silhouette.js'
import { cloudChart } from './motifs2.js'

const last = (rows) => rows[rows.length - 1]

/** Nube: un óvalo con una vuelta de conchitas (las "bolitas") en la mitad de arriba. */
export function cloud({ width, gauge }) {
  const height = width * 0.55
  const base = flat.oval({ length: width, width: height * 0.8, gauge })
  const rows = base.sections[0].rows
  const C = last(rows).count
  const half = Math.floor(C / 2)
  const k = Math.max(3, Math.floor(half / 4))
  const rest = C - 4 * k
  const n = rows.length + 1
  const shell = makeRow({
    id: `r${n}`, label: `V${n}`, count: k, tokens: null,
    text: `Conchitas en la mitad de arriba: (salta 1 pt, 6 pa en el siguiente, salta 1 pt, 1 pd en el siguiente) x${k}, 1 pd en cada uno de los ${rest} puntos que quedan (${k} conchitas)`,
    long: `Esta vuelta hace las bolitas de la nube. Empieza al comienzo de uno de los lados largos. Repite ${k} veces: salta 1 punto, haz 6 puntos altos en el siguiente punto (forman un abanico), salta 1 punto y haz 1 punto deslizado en el siguiente. Por el otro lado (la parte de abajo de la nube) haz 1 punto deslizado en cada uno de los ${rest} puntos. Tendrás ${k} conchitas.`,
    notes: ['Si es la primera vez que haces pa, mira "Punto alto" en el glosario.'],
  })
  return {
    ...base,
    title: 'Nube',
    chart: cloudChart(base, k),
    sections: [{ ...base.sections[0], rows: [...rows, shell], intro: `${base.sections[0].intro} Al final, una vuelta de conchitas forma las bolitas de arriba.` }],
    size: `Medida aproximada: ${fmt(width)} cm de ancho × ${fmt(height)} cm de alto.`,
    meters: base.meters + Math.ceil(base.meters * 0.35),
  }
}

/** Sol: un círculo con rayos triangulares alrededor. */
export function sun({ diameter, gauge }) {
  const center = diameter * 0.62
  const base = flat.circle({ diameter: center, gauge })
  const rows = base.sections[0].rows
  const C = last(rows).count
  // Cada rayo ocupa `step` puntos del borde; buscamos entre 8 y 14 rayos.
  const step = [3, 4, 6, 2].find((s) => C % s === 0 && C / s >= 8 && C / s <= 14) || (C >= 24 ? 3 : 2)
  const rays = Math.floor(C / step)
  const long = diameter > 8
  const chain = long ? 5 : 4
  const down = long ? '1 pb, 1 mpa, 1 pa, 1 pad' : '1 pb, 1 mpa, 1 pa'
  const downLong = long ? '1 punto bajo, 1 medio punto alto, 1 punto alto y 1 punto alto doble' : '1 punto bajo, 1 medio punto alto y 1 punto alto'
  const n = rows.length + 1
  const ray = makeRow({
    id: `r${n}`, label: `V${n}`, count: rays, tokens: null,
    text: `Rayos: (cad ${chain}, empezando en la 2ª cad desde la aguja: ${down}; salta ${step - 1} pt${step - 1 > 1 ? 's' : ''}, 1 pd en el siguiente) x${rays} (${rays} rayos)`,
    long: `Repite ${rays} veces: teje ${chain} cadenetas y, bajando por ellas desde la segunda cadeneta contando desde la aguja, haz ${downLong}. Así se forma un triangulito. Luego salta ${step - 1 === 1 ? '1 punto' : `${step - 1} puntos`} del borde y haz 1 punto deslizado en el siguiente. Tendrás ${rays} rayos.`,
    notes: ['Puedes tejer el centro en amarillo y cambiar a naranja para los rayos.'],
  })
  return {
    ...base,
    title: 'Sol',
    sections: [{ ...base.sections[0], rows: [...rows, ray], intro: 'Primero se teje el centro redondo y al final, en la misma pieza, los rayos.' }],
    size: `Medida aproximada: ${fmt(diameter)} cm de punta a punta (el centro mide ${fmt(center)} cm).`,
    meters: base.meters + Math.ceil(base.meters * 0.4),
  }
}

export const RAINBOW = ['morado', 'azul', 'verde', 'amarillo', 'naranja', 'rojo']

/** Arcoíris: medio círculo con franjas de colores (de adentro hacia afuera). */
export function rainbow({ diameter, gauge, bands = 6 }) {
  const base = flat.semicircle({ diameter, gauge })
  const rows = base.sections[0].rows
  const colors = RAINBOW.slice(RAINBOW.length - bands)
  const per = rows.length / bands
  const st = Array(bands).fill(0)
  const out = rows.map((r, i) => {
    const b = Math.min(bands - 1, Math.floor(i / per))
    st[b] += r.count
    const first = i === 0 || Math.min(bands - 1, Math.floor((i - 1) / per)) !== b
    return first ? { ...r, notes: [...r.notes, i === 0 ? `Empieza en ${colors[b]}.` : `Cambia a ${colors[b]}.`] } : r
  })
  return {
    ...base,
    title: 'Arcoíris',
    sections: [{ ...base.sections[0], rows: out, intro: `${base.sections[0].intro} Cada franja es de un color, de adentro hacia afuera: ${colors.join(', ')}. Para cambiar, haz la última lazada del punto anterior con el color nuevo.` }],
    colors: colors.map((c, i) => ({ name: c, meters: yarnMeters(st[i], gauge) })),
  }
}

/** Figuras de silueta con sus medidas por defecto. */
export function moon({ size, gauge }) {
  return silhouette({ title: 'Luna', inside: SILHOUETTES.luna, width: size * 0.66, height: size, gauge, intro: 'Se teje en filas de ida y vuelta, de la punta de abajo a la de arriba. Los bordes cambian en cada fila para dibujar la curva.' })
}
export function dropFlat({ width, height, gauge }) {
  return silhouette({ title: 'Gota plana', inside: SILHOUETTES.gota, width, height, gauge, intro: 'Se teje en filas de ida y vuelta, desde la parte redonda hasta la punta.' })
}
export function fish({ length, gauge }) {
  return silhouette({ title: 'Pez', inside: SILHOUETTES.pez, width: length * 0.6, height: length, gauge, intro: 'El pez se teje parado, en filas de ida y vuelta: se empieza por la boca y se termina en la cola. Después lo acuestas como quieras.', outro: 'Final: borda un ojo con hilo negro (o cose uno de seguridad) y, si quieres, unas rayas o escamas.' })
}
export function wing({ width, height, gauge }) {
  return silhouette({ title: 'Ala de mariposa', inside: SILHOUETTES.ala, width, height, gauge, intro: 'Se teje en filas de ida y vuelta. El lado angosto (izquierda) es el que se cose al cuerpo.' })
}

