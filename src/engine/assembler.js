// Armador de amigurumi: junta varias piezas en un solo patrón con instrucciones de armado.
import { fmt } from './builder.js'
import { modelFigure } from './figure.js'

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
      { id: 'pico', title: 'Pico', shape: 'cono', tint: '#f7b267', color: 'En naranja o amarillo oscuro.', params: (S) => ({ diameter: 0.1 * S, height: 0.08 * S, tip: 'aguda', end: 'abierto' }) },
      { id: 'piernas', title: 'Patitas', shape: 'tubo', count: 2, optional: true, tint: '#f7b267', color: 'En naranja.', params: (S) => ({ diameter: 0.07 * S, length: 0.12 * S, start: 'plano', end: 'abierto' }) },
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

MODELS.perro = {
  name: 'Perrito', icon: 'dog',
  description: 'Orejas caídas, hocico y colita.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'esfera', params: (S) => ({ diameter: 0.44 * S, head: true }) },
    { id: 'hocico', title: 'Hocico', shape: 'cupula', optional: true, color: 'Queda lindo en un color más claro.', params: (S) => ({ diameter: 0.2 * S, depth: 0.09 * S }) },
    { id: 'orejas', title: 'Orejas', shape: 'hoja', count: 2, optional: true, color: 'Puedes hacerlas de otro color, como manchas.', params: (S) => ({ length: 0.26 * S, width: 0.14 * S }) },
    { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.36 * S, top: 0.25 * S, height: 0.38 * S, end: 'abierto' }) },
    { id: 'brazos', title: 'Patas delanteras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.12 * S, length: 0.25 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'piernas', title: 'Patas traseras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.14 * S, length: 0.16 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'cola', title: 'Cola', shape: 'cono', optional: true, params: (S) => ({ diameter: 0.08 * S, height: 0.16 * S, tip: 'suave', end: 'abierto' }) },
  ],
  face: 'Borda una nariz grande y ovalada en la punta del hocico con hilo negro.',
  ears: 'Las orejas son planas: cose la parte ancha de cada una a los lados de la cabeza, dejándolas caídas, más o menos',
}

MODELS.raton = {
  name: 'Ratoncito', icon: 'mouse',
  description: 'Orejas grandes y redondas y cola larga.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'ovoide', params: (S) => ({ width: 0.4 * S, height: 0.44 * S, form: 'huevo', head: true }) },
    { id: 'orejas', title: 'Orejas', shape: 'circulo', count: 2, optional: true, color: 'Puedes hacer 2 más en rosado y coserlas por delante.', params: (S) => ({ diameter: 0.22 * S }) },
    { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.34 * S, top: 0.22 * S, height: 0.36 * S, end: 'abierto' }) },
    { id: 'brazos', title: 'Brazos', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.09 * S, length: 0.24 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'piernas', title: 'Piernas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.12 * S, length: 0.15 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'cola', title: 'Cola', shape: 'tubo', optional: true, params: (S) => ({ diameter: 0.05 * S, length: 0.45 * S, start: 'redondeado', end: 'abierto' }) },
  ],
  face: 'Borda una naricita rosada en la punta de la cabeza y unos bigotes finos.',
  ears: 'Dobla un poco cada oreja por la base, para que quede como una cuchara, y cóselas paradas',
}

MODELS.pinguino = {
  name: 'Pingüino', icon: 'penguin',
  description: 'Cuerpo y cabeza en una pieza, barriguita blanca, aletas y patas.',
  parts: [
    { id: 'cabeza', title: 'Cuerpo con cabeza', shape: 'ovoide', tint: '#9fb0c8', color: 'En negro o azul oscuro.', params: (S) => ({ width: 0.7 * S, height: 0.95 * S, form: 'huevo', head: true }) },
    { id: 'barriga', title: 'Barriga', shape: 'ovalo', color: 'En blanco.', params: (S) => ({ length: 0.6 * S, width: 0.42 * S }), step: 'Barriga: cósela en el frente, centrada, con la parte más angosta hacia arriba, justo debajo de los ojos.' },
    { id: 'alas', title: 'Aletas', shape: 'hoja', count: 2, tint: '#9fb0c8', params: (S) => ({ length: 0.38 * S, width: 0.17 * S }) },
    { id: 'pico', title: 'Pico', shape: 'cono', tint: '#f7b267', color: 'En naranja o amarillo.', params: (S) => ({ diameter: 0.1 * S, height: 0.09 * S, tip: 'aguda', end: 'abierto' }) },
    { id: 'piernas', title: 'Patas', shape: 'ovalo', count: 2, optional: true, tint: '#f7b267', color: 'En naranja.', params: (S) => ({ length: 0.2 * S, width: 0.11 * S }) },
  ],
  legs: 'Patas: cóselas planas debajo del cuerpo, hacia el frente, para que el pingüino se pare.',
}

const OPTIONAL_LABELS = { orejas: 'Orejas', hocico: 'Hocico', cola: 'Cola', piernas: 'Patas' }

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
 * Junta varias piezas en una lista de secciones.
 * parts: [{ id, title, shape, params, count?, color? }]
 * `lookup(shapeId)` devuelve la figura; `build(shapeId, params, gauge)` genera su patrón.
 */
export function combine(parts, gauge, { lookup, build }) {
  const sections = []
  const built = {}
  let meters = 0
  for (const part of parts) {
    const shape = lookup(part.shape)
    const { pattern, error } = build(part.shape, clampParams(shape, part.params), gauge)
    if (error) throw new Error(`${part.title}: ${error}`)
    built[part.id] = pattern
    const count = part.count || 1
    meters += pattern.meters * count
    pattern.sections.forEach((sec, i) => {
      const s = prefixed(sec, part.id)
      const many = pattern.sections.length > 1
      sections.push({
        ...s,
        id: `${part.id}-${sec.id}`,
        part: i === 0 ? part.id : undefined,
        title: (many ? `${part.title}: ${sec.title.replace(/ \((haz|repite).*\)$/, '')}` : part.title) + (count > 1 ? ` (haz ${count})` : sec.repeat ? ` (haz ${sec.repeat})` : ''),
        repeat: count > 1 ? count * (sec.repeat || 1) : sec.repeat,
        intro: [i === 0 ? part.color : null, sec.intro].filter(Boolean).join(' ') || undefined,
        size: i === 0 ? pattern.size.replace('Medida aproximada: ', '') : undefined,
        chart: prefixChart(sec.chart || (i === 0 ? pattern.chart : null), part.id),
      })
    })
  }
  return { sections, built, meters: Math.ceil(meters) }
}

/** Arma el patrón completo de un modelo. */
export function assemble({ modelo, size, ...opts }, gauge, deps) {
  const model = MODELS[modelo]
  if (!model) throw new Error('Modelo desconocido')
  const S = Number(size)
  const included = model.parts
    .filter((p) => !p.optional || opts[`con_${p.id}`] !== false)
    .map((p) => ({ ...p, params: p.params(S) }))
  const { sections, built, meters } = combine(included, gauge, deps)

  // ---------- Armado ----------
  const has = (id) => !!built[id]
  const head = built.cabeza
  const headCounts = head.chart.counts
  const H = headCounts.length
  const headMax = Math.max(...headCounts)
  const earRound = Math.max(2, Math.round(H * 0.22))
  const steps = []
  const add = (parts, text) => steps.push({ text, parts: parts.filter((id) => built[id]) })
  add(['cabeza'], 'Cabeza: antes de rellenarla, coloca los ojos de seguridad donde indica la nota de la cabeza. Luego rellénala bien y ciérrala.')
  if (has('hocico')) add(['hocico', 'cabeza'], `Hocico: rellénalo un poco y cóselo centrado debajo de los ojos, más o menos a ${Math.max(1, Math.round(H * 0.08))} vueltas de ellos. ${model.face}`)
  else if (model.face) add(['cabeza'], `Cara: ${model.face}`)
  if (has('pico')) add(['pico', 'cabeza'], 'Pico: rellénalo un poquito y cóselo centrado entre los ojos, justo debajo de ellos.')
  if (has('orejas')) {
    add(['orejas', 'cabeza'], `Orejas: ${model.ears || 'cóselas'} a cada lado de la parte de arriba de la cabeza, entre la V${earRound} y la V${earRound + 2} de la cabeza, con unos ${Math.round(headMax * 0.35)} puntos de separación entre ellas.`)
  }
  if (has('cuerpo')) add(['cuerpo', 'cabeza'], 'Cuello: rellena bien el cuerpo, sobre todo la parte del cuello, y cose la cabeza encima de la abertura, centrada. Agrega relleno antes de terminar la costura para que la cabeza quede firme.')
  for (const p of included) if (p.step) add([p.id], p.step)
  if (has('alas')) add(['alas'], `${built.alas.title === 'Hoja' ? 'Aletas' : 'Alas'}: no las rellenes. Cose una a cada lado del cuerpo, a la altura de la mitad, por la parte más ancha.`)
  if (has('brazos')) add(['brazos', 'cuerpo'], 'Brazos: rellena solo la parte redondeada (la mano), aplana la abertura y cose uno a cada lado del cuerpo, 1 o 2 vueltas debajo del cuello.')
  if (has('piernas')) add(['piernas'], model.legs || (modelo === 'pollito'
    ? 'Patitas: rellénalas un poco y cóselas debajo del cuerpo, separadas, para que el pollito se pare.'
    : 'Piernas: rellénalas y cóselas en la parte de abajo del cuerpo, un poco separadas, para que el muñeco quede sentado.'))
  if (has('cola')) add(['cola'], 'Cola: cósela atrás, en la parte de abajo del cuerpo.')
  add([], 'Esconde todas las hebras dentro de la pieza. ¡Listo!')

  return {
    title: `${model.name} de ${fmt(S)} cm`,
    chart: null,
    sections,
    assembly: steps,
    figure: modelFigure(modelo, included),
    size: `Medida aproximada: ${fmt(S)} cm de alto${has('cuerpo') ? ' sentado' : ''}. Cabeza: ${head.size.replace('Medida aproximada: ', '')}`,
    meters,
    stuffing: true,
    eyes: true,
  }
}
