// Armador de amigurumi: junta varias piezas en un solo patrón con instrucciones de armado.
import { fmt } from './builder.js'

// Las medidas de cada pieza son proporcionales al alto total (S).
export const MODELS = {
  oso: {
    name: 'Osito', icon: 'bear',
    description: 'Cabeza redonda, orejitas, hocico y cola de bolita.',
    parts: [
      { id: 'cabeza', title: 'Cabeza', shape: 'esfera', params: (S) => ({ diameter: 0.45 * S, head: true }) },
      { id: 'hocico', title: 'Hocico', shape: 'cupula', optional: true, color: 'En un color más claro, si quieres.', params: (S) => ({ diameter: 0.18 * S, depth: 0.07 * S }) },
      { id: 'orejas', title: 'Orejas', shape: 'cupula', count: 2, optional: true, params: (S) => ({ diameter: 0.15 * S, depth: 0.06 * S }) },
      { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.38 * S, top: 0.26 * S, height: 0.38 * S, end: 'abierto' }) },
      { id: 'brazos', title: 'Brazos', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.12 * S, length: 0.26 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'piernas', title: 'Piernas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.15 * S, length: 0.18 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'cola', title: 'Cola', shape: 'esfera', optional: true, params: (S) => ({ diameter: 0.09 * S }) },
    ],
    face: 'Borda la nariz en el hocico con hilo negro o marrón.',
    ears: 'Aplana las orejas (sin relleno) y cóselas',
  },
  gato: {
    name: 'Gatito', icon: 'cat',
    description: 'Orejas puntiagudas y cola larga.',
    parts: [
      { id: 'cabeza', title: 'Cabeza', shape: 'ovoide', params: (S) => ({ width: 0.47 * S, height: 0.4 * S, form: 'elipse', head: true }) },
      { id: 'orejas', title: 'Orejas', shape: 'cono', count: 2, optional: true, params: (S) => ({ diameter: 0.15 * S, height: 0.12 * S, tip: 'aguda', end: 'abierto' }) },
      { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.36 * S, top: 0.24 * S, height: 0.4 * S, end: 'abierto' }) },
      { id: 'brazos', title: 'Patas delanteras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.11 * S, length: 0.26 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'piernas', title: 'Patas traseras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.13 * S, length: 0.16 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'cola', title: 'Cola', shape: 'tubo', optional: true, params: (S) => ({ diameter: 0.08 * S, length: 0.38 * S, start: 'redondeado', end: 'abierto' }) },
    ],
    face: 'Borda una naricita rosada en forma de triángulo y, si quieres, unos bigotes.',
    ears: 'No rellenes las orejas; aplánalas y cóselas',
  },
  conejo: {
    name: 'Conejito', icon: 'bunny',
    description: 'Orejas largas y colita redonda.',
    parts: [
      { id: 'cabeza', title: 'Cabeza', shape: 'esfera', params: (S) => ({ diameter: 0.4 * S, head: true }) },
      { id: 'orejas', title: 'Orejas', shape: 'tubo', count: 2, optional: true, params: (S) => ({ diameter: 0.1 * S, length: 0.32 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.34 * S, top: 0.22 * S, height: 0.34 * S, end: 'abierto' }) },
      { id: 'brazos', title: 'Brazos', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.1 * S, length: 0.22 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'piernas', title: 'Piernas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.13 * S, length: 0.16 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'cola', title: 'Colita', shape: 'esfera', optional: true, color: 'Queda linda en blanco.', params: (S) => ({ diameter: 0.1 * S }) },
    ],
    face: 'Borda una naricita en forma de "Y" con hilo rosado.',
    ears: 'No rellenes las orejas; aplana la abertura y cóselas paradas',
  },
  pollito: {
    name: 'Pollito', icon: 'chick',
    description: 'Cabeza y cuerpo en una sola pieza, alitas y piquito.',
    parts: [
      { id: 'cabeza', title: 'Cuerpo con cabeza', shape: 'ovoide', params: (S) => ({ width: 0.75 * S, height: 0.9 * S, form: 'huevo', head: true }) },
      { id: 'alas', title: 'Alas', shape: 'cupula', count: 2, params: (S) => ({ diameter: 0.25 * S, depth: 0.08 * S }) },
      { id: 'pico', title: 'Pico', shape: 'cono', color: 'En naranja o amarillo oscuro.', params: (S) => ({ diameter: 0.1 * S, height: 0.08 * S, tip: 'aguda', end: 'abierto' }) },
      { id: 'piernas', title: 'Patitas', shape: 'tubo', count: 2, optional: true, color: 'En naranja.', params: (S) => ({ diameter: 0.07 * S, length: 0.12 * S, start: 'plano', end: 'abierto' }) },
    ],
    face: 'Si quieres, borda o pega unos cachetes rosados debajo de los ojos.',
  },
  muneco: {
    name: 'Muñeco', icon: 'doll',
    description: 'Base para muñecas y muñecos: cabeza, cuerpo, brazos y piernas.',
    parts: [
      { id: 'cabeza', title: 'Cabeza', shape: 'esfera', color: 'En color piel.', params: (S) => ({ diameter: 0.38 * S, head: true }) },
      { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', color: 'Puedes cambiar de color a la mitad para hacer la ropa.', params: (S) => ({ bottom: 0.32 * S, top: 0.24 * S, height: 0.33 * S, end: 'abierto' }) },
      { id: 'brazos', title: 'Brazos', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.1 * S, length: 0.3 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'piernas', title: 'Piernas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.12 * S, length: 0.3 * S, start: 'redondeado', end: 'abierto' }) },
    ],
    face: 'Para el pelo, cose hebras de hilo sobre la cabeza o teje una cúpula del tamaño de la cabeza como gorrito o peluca.',
  },
}

const OPTIONAL_LABELS = { orejas: 'Orejas', hocico: 'Hocico', cola: 'Cola', piernas: 'Patitas' }

/** Opciones que se pueden quitar en un modelo. */
export const optionalParts = (modelId) =>
  (MODELS[modelId]?.parts || []).filter((p) => p.optional).map((p) => ({ id: p.id, label: OPTIONAL_LABELS[p.id] || p.title }))

function prefixed(section, prefix) {
  const rows = section.rows.map((r) => ({ ...r, id: `${prefix}-${r.id}` }))
  return { ...section, rows }
}

function prefixChart(chart, prefix) {
  if (!chart) return null
  const fix = (ids) => ids?.map((id) => `${prefix}-${id}`)
  return { ...chart, rowIds: fix(chart.rowIds), centerIds: fix(chart.centerIds), pointIds: fix(chart.pointIds) }
}

/** Ajusta un valor a los límites que acepta la figura. */
function clampParams(shape, params) {
  const out = { ...params }
  for (const def of shape.params) {
    if (def.type === 'number' && out[def.id] !== undefined) {
      out[def.id] = Math.round(Math.min(def.max, Math.max(def.min, out[def.id])) * 10) / 10
    }
  }
  return out
}

/**
 * Arma el patrón completo de un modelo.
 * `lookup(shapeId)` devuelve la figura; `build(shapeId, params, gauge)` genera su patrón.
 */
export function assemble({ modelo, size, ...opts }, gauge, { lookup, build }) {
  const model = MODELS[modelo]
  if (!model) throw new Error('Modelo desconocido')
  const S = Number(size)
  const included = model.parts.filter((p) => !p.optional || opts[`con_${p.id}`] !== false)
  const sections = []
  const built = {}
  let meters = 0
  for (const part of included) {
    const shape = lookup(part.shape)
    const { pattern, error } = build(part.shape, clampParams(shape, part.params(S)), gauge)
    if (error) throw new Error(`${part.title}: ${error}`)
    built[part.id] = pattern
    const count = part.count || 1
    meters += pattern.meters * count
    pattern.sections.forEach((sec, i) => {
      const s = prefixed(sec, part.id)
      sections.push({
        ...s,
        id: `${part.id}-${sec.id}`,
        title: count > 1 ? `${part.title} (haz ${count})` : part.title,
        repeat: count > 1 ? count : sec.repeat,
        intro: [part.color, sec.intro].filter(Boolean).join(' ') || undefined,
        size: i === 0 ? pattern.size.replace('Medida aproximada: ', '') : undefined,
        chart: i === 0 ? prefixChart(pattern.chart || sec.chart, part.id) : prefixChart(sec.chart, part.id),
      })
    })
  }

  // ---------- Armado ----------
  const has = (id) => !!built[id]
  const head = built.cabeza
  const headCounts = head.chart.counts
  const H = headCounts.length
  const headMax = Math.max(...headCounts)
  const earRound = Math.max(2, Math.round(H * 0.22))
  const steps = []
  steps.push('Cabeza: antes de rellenarla, coloca los ojos de seguridad donde indica la nota de la cabeza. Luego rellénala bien y ciérrala.')
  if (has('hocico')) steps.push(`Hocico: rellénalo un poco y cóselo centrado debajo de los ojos, más o menos a ${Math.max(1, Math.round(H * 0.08))} vueltas de ellos. ${model.face}`)
  else if (model.face) steps.push(`Cara: ${model.face}`)
  if (has('pico')) steps.push('Pico: rellénalo un poquito y cóselo centrado entre los ojos, justo debajo de ellos.')
  if (has('orejas')) {
    steps.push(`Orejas: ${model.ears || 'cóselas'} a cada lado de la parte de arriba de la cabeza, entre la V${earRound} y la V${earRound + 2} de la cabeza, con unos ${Math.round(headMax * 0.35)} puntos de separación entre ellas.`)
  }
  if (has('cuerpo')) steps.push('Cuello: rellena bien el cuerpo, sobre todo la parte del cuello, y cose la cabeza encima de la abertura, centrada. Agrega relleno antes de terminar la costura para que la cabeza quede firme.')
  if (has('alas')) steps.push('Alas: no las rellenes. Aplánalas y cose una a cada lado del cuerpo, a la altura de la mitad.')
  if (has('brazos')) steps.push('Brazos: rellena solo la parte redondeada (la mano), aplana la abertura y cose uno a cada lado del cuerpo, 1 o 2 vueltas debajo del cuello.')
  if (has('piernas')) steps.push(modelo === 'pollito'
    ? 'Patitas: rellénalas un poco y cóselas debajo del cuerpo, separadas, para que el pollito se pare.'
    : 'Piernas: rellénalas y cóselas en la parte de abajo del cuerpo, un poco separadas, para que el muñeco quede sentado.')
  if (has('cola')) steps.push('Cola: cósela atrás, en la parte de abajo del cuerpo.')
  steps.push('Esconde todas las hebras dentro de la pieza. ¡Listo!')

  return {
    title: `${model.name} de ${fmt(S)} cm`,
    chart: null,
    sections,
    assembly: steps,
    size: `Medida aproximada: ${fmt(S)} cm de alto${has('cuerpo') ? ' sentado' : ''}. Cabeza: ${head.size.replace('Medida aproximada: ', '')}`,
    meters: Math.ceil(meters),
    stuffing: true,
    eyes: true,
  }
}
