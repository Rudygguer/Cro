// Figuras 3D armadas en varias partes: corazón y rosca.
import { perCm, yarnMeters } from './gauge.js'
import { makeRow, tokenRow, roundsFromCounts, fmt } from './builder.js'
import { distribute, repeat } from './notation.js'

/** Corazón 3D: dos lóbulos que se unen y bajan hasta la punta. */
export function heart({ width, gauge }) {
  const { st, row } = perCm(gauge)
  // Cada lóbulo mide la mitad del ancho.
  const k = Math.max(2, Math.round((Math.PI * (width / 2) * st) / 6))
  const lobeCounts = Array.from({ length: k }, (_, i) => 6 * (i + 1))
  const even = Math.max(1, Math.round(k * 0.6))
  for (let i = 0; i < even; i++) lobeCounts.push(6 * k)
  const lobe = roundsFromCounts(lobeCounts, { prefix: 'l' })

  const joined = 12 * k
  const body = [makeRow({
    id: 'u1',
    label: 'V1',
    count: joined,
    tokens: repeat('sc', joined),
    text: `Une los lóbulos: ${6 * k} pb alrededor del lóbulo 1 y ${6 * k} pb alrededor del lóbulo 2 (${joined})`,
    long: `Con el lóbulo 2 todavía en la aguja, haz el primer punto bajo en cualquier punto del lóbulo 1 para unirlos. Sigue con ${6 * k} puntos bajos alrededor del lóbulo 1 y luego ${6 * k} puntos bajos alrededor del lóbulo 2. Tendrás ${joined} puntos. Cose el agujerito que queda entre los dos lóbulos con la hebra sobrante.`,
  })]
  // Disminuye hasta la punta a lo largo de ~0,55 × el ancho.
  const n = Math.max(2, Math.round(width * 0.55 * row))
  const counts = [joined]
  for (let i = 1; i <= n; i++) {
    const target = Math.round((joined - ((joined - 6) * i) / n) / 6) * 6
    const prev = counts[counts.length - 1]
    counts.push(Math.max(6, Math.max(Math.ceil(prev / 2), Math.min(prev, target))))
  }
  let changes = 0
  for (let i = 1; i < counts.length; i++) {
    const shift = counts[i] !== counts[i - 1] && changes++ % 2 === 1 ? 0.5 : 0
    body.push(tokenRow({ id: `u${i + 1}`, label: `V${i + 1}`, tokens: distribute(counts[i - 1], counts[i], shift) }))
  }
  const stuff = body.findIndex((r) => r.count <= joined * 0.4)
  body[stuff > 0 ? stuff : body.length - 1].notes.push('Relleno: rellena el corazón ahora, sobre todo los lóbulos, y sigue rellenando mientras cierras.')

  const totalSt = 2 * lobeCounts.reduce((a, b) => a + b, 0) + counts.reduce((a, b) => a + b, 0)
  return {
    title: 'Corazón 3D',
    chart: null,
    sections: [
      {
        id: 's1',
        title: 'Lóbulos (haz 2)',
        repeat: 2,
        intro: 'Los dos lóbulos son las dos "bolitas" de arriba del corazón.',
        rows: lobe,
        outro: 'Lóbulo 1: corta la hebra y escóndela. Lóbulo 2: no cortes la hebra, sigue con la unión.',
        chart: { type: 'profile', counts: lobeCounts, rowIds: lobe.map((r) => r.id), blo: [] },
      },
      {
        id: 's2',
        title: 'Unión y punta',
        rows: body,
        outro: `Cierre: corta la hebra dejando unos 15 cm, pásala por la hebra delantera de los ${counts[counts.length - 1]} puntos que quedan y tira para cerrar.`,
        chart: { type: 'profile', counts, rowIds: body.map((r) => r.id), blo: [] },
      },
    ],
    size: `Medida aproximada: ${fmt((12 * k) / (Math.PI * st) * 1.05)} cm de ancho × ${fmt((width / 2) * 0.7 + n / row)} cm de alto.`,
    meters: yarnMeters(totalSt, gauge),
    stuffing: true,
  }
}

/** Rosca (donut): un tubo largo que se cierra en anillo. */
export function donut({ diameter, thickness, gauge }) {
  const { st, row } = perCm(gauge)
  const c = Math.max(8, Math.round(Math.PI * thickness * st))
  const length = Math.PI * Math.max(thickness, diameter - thickness)
  const n = Math.max(4, Math.round(length * row))
  const rows = [makeRow({
    id: 'r1',
    label: 'V1',
    count: c,
    tokens: repeat('sc', c),
    text: `Cad ${c}, únela con 1 pd a la primera formando un anillo. 1 pb en cada cad (${c})`,
    long: `Teje ${c} cadenetas y únelas con un punto deslizado a la primera, cuidando que la cadeneta no quede torcida. Haz 1 punto bajo en cada cadeneta. Tendrás ${c} puntos.`,
  })]
  for (let i = 2; i <= n; i++) rows.push(tokenRow({ id: `r${i}`, label: `V${i}`, tokens: repeat('sc', c) }))
  rows[Math.floor(n / 2)].notes.push('Relleno: empieza a rellenar el tubo poco a poco desde el principio; sigue rellenando a medida que avanzas.')
  return {
    title: 'Rosca (donut)',
    sections: [{
      id: 's1',
      title: 'Instrucciones',
      intro: 'Es un tubo largo abierto por los dos lados que luego se une en forma de anillo.',
      rows,
      outro: 'Final: corta la hebra dejando unos 40 cm. Termina de rellenar, une los dos extremos del tubo y cóselos entre sí punto por punto para cerrar la rosca.',
    }],
    chart: { type: 'profile', counts: rows.map((r) => r.count), rowIds: rows.map((r) => r.id), blo: [] },
    size: `Medida aproximada: ${fmt(diameter)} cm de diámetro × ${fmt(c / (Math.PI * st))} cm de grosor.`,
    meters: yarnMeters(c * n, gauge),
    stuffing: true,
  }
}
