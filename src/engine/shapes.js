// Catálogo de figuras que la página sabe generar.
import * as flat from './flat.js'
import { solidPattern, profiles } from './solids.js'
import * as extra from './extra.js'
import { MODELS, assemble, combine, optionalParts } from './assembler.js'
import { pixelPattern, PIXEL_DEFAULT } from './pixel.js'
import { compositeFigure } from './figure.js'
import { describeGauge, yarnMeters, perCm } from './gauge.js'

/** Ajusta un diámetro para que su vuelta tenga un múltiplo de 6 puntos. */
const snap = (d, g) => {
  const st = perCm(g).st
  return (Math.max(1, Math.round((Math.PI * d * st) / 6)) * 6) / (Math.PI * st)
}

const num = (id, label, def, { min = 1, max = 60, step = 0.5, unit = 'cm', help } = {}) => ({ id, label, type: 'number', default: def, min, max, step, unit, help })
const select = (id, label, def, options, help) => ({ id, label, type: 'select', default: def, options, help })
const check = (id, label, def, help) => ({ id, label, type: 'check', default: def, help })

const ENDS = [
  { value: 'abierto', label: 'Abierto (para coser a otra pieza)' },
  { value: 'plano', label: 'Cerrado plano' },
  { value: 'redondeado', label: 'Cerrado redondeado' },
]

export const CATEGORIES = [
  { id: 'armador', name: 'Armador de amigurumi', description: 'Elige un muñeco y su tamaño: te damos todas las piezas y cómo armarlo.' },
  { id: 'piezas', name: 'Partes de amigurumi', description: 'Piezas listas para armar tu muñeco.' },
  { id: '3d', name: 'Figuras 3D', description: 'Volúmenes que se rellenan.' },
  { id: 'planas', name: 'Figuras planas', description: 'Piezas planas para apliques, bases y detalles.' },
]

export const SHAPES = [
  // ---------- Planas ----------
  {
    id: 'circulo', category: 'planas', name: 'Círculo', icon: 'circle',
    description: 'Base para cuerpos, mejillas, orejas planas o posavasos.',
    params: [num('diameter', 'Diámetro', 6)],
    build: (p, g) => flat.circle({ diameter: p.diameter, gauge: g }),
  },
  {
    id: 'hexagono', category: 'planas', name: 'Hexágono y polígonos', icon: 'hexagon',
    description: 'Hexágono, pentágono u octágono. Se unen varios para mantas o pelotas.',
    params: [
      select('sides', 'Lados', 6, [{ value: 5, label: '5 lados (pentágono)' }, { value: 6, label: '6 lados (hexágono)' }, { value: 8, label: '8 lados (octágono)' }]),
      num('diameter', 'Ancho', 6),
    ],
    build: (p, g) => flat.circle({ diameter: p.diameter, gauge: g, hexagon: true, sides: Number(p.sides) || 6 }),
  },
  {
    id: 'semicirculo', category: 'planas', name: 'Medio círculo', icon: 'half',
    description: 'Arcoíris, abanicos, orejas planas y caparazones.',
    params: [num('diameter', 'Ancho', 8)],
    build: (p, g) => flat.semicircle({ diameter: p.diameter, gauge: g }),
  },
  {
    id: 'aro', category: 'planas', name: 'Aro plano', icon: 'ring',
    description: 'Un anillo con agujero: marcos, coronas, ruedas y portavasos calados.',
    params: [num('diameter', 'Diámetro total', 8, { min: 2 }), num('hole', 'Agujero del medio', 3, { min: 0.5 })],
    validate: (p) => (p.hole >= p.diameter - 0.5 ? 'El agujero tiene que ser más chico que el diámetro total.' : null),
    build: (p, g) => flat.flatRing({ diameter: p.diameter, hole: p.hole, gauge: g }),
  },
  {
    id: 'rombo', category: 'planas', name: 'Rombo', icon: 'diamond',
    description: 'Diamantes, cometas, escamas y detalles de ropa.',
    params: [num('width', 'Ancho', 6), num('height', 'Alto', 8)],
    build: (p, g) => flat.rhombus({ width: p.width, height: p.height, gauge: g }),
  },
  {
    id: 'corazon-plano', category: 'planas', name: 'Corazón plano', icon: 'heart',
    description: 'Aplique para ropa, tarjetas y cojines.',
    params: [num('width', 'Ancho', 7, { min: 3 })],
    build: (p, g) => flat.flatHeart({ width: p.width, gauge: g }),
  },
  {
    id: 'ovalo', category: 'planas', name: 'Óvalo', icon: 'oval',
    description: 'Suelas de zapatos, bases de cuerpos alargados, hocicos planos.',
    params: [num('length', 'Largo', 8), num('width', 'Ancho', 4)],
    validate: (p) => (p.length <= p.width ? 'El largo tiene que ser mayor que el ancho.' : null),
    build: (p, g) => flat.oval({ length: p.length, width: p.width, gauge: g }),
  },
  {
    id: 'cuadrado', category: 'planas', name: 'Cuadrado en vueltas', icon: 'square',
    description: 'Se teje desde el centro. Ideal para cuadritos que luego se unen.',
    params: [num('size', 'Lado', 6)],
    build: (p, g) => flat.squareRounds({ size: p.size, gauge: g }),
  },
  {
    id: 'rectangulo', category: 'planas', name: 'Rectángulo o cuadrado en filas', icon: 'rect',
    description: 'Bufandas de muñeco, mantitas, ropa o las caras de un cubo.',
    params: [num('width', 'Ancho', 8), num('height', 'Alto', 5)],
    build: (p, g) => flat.rectangle({ width: p.width, height: p.height, gauge: g, title: p.width === p.height ? 'Cuadrado en filas' : 'Rectángulo en filas' }),
  },
  {
    id: 'triangulo', category: 'planas', name: 'Triángulo', icon: 'triangle',
    description: 'Orejas de gato planas, picos, aletas o banderines.',
    params: [num('base', 'Base', 6), num('height', 'Alto', 5)],
    build: (p, g) => flat.triangle({ base: p.base, height: p.height, gauge: g }),
  },
  {
    id: 'estrella', category: 'planas', name: 'Estrella', icon: 'star',
    description: 'Adornos, apliques y móviles.',
    params: [
      select('points', 'Puntas', 5, [5, 6, 7, 8].map((n) => ({ value: n, label: `${n} puntas` }))),
      num('diameter', 'Tamaño (de punta a punta)', 10),
    ],
    build: (p, g) => flat.star({ points: Number(p.points), diameter: p.diameter, gauge: g }),
  },

  {
    id: 'hoja', category: 'planas', name: 'Hoja', icon: 'leaf',
    description: 'Hojas para flores, frutas, coronas y plantitas.',
    params: [num('length', 'Largo', 6), num('width', 'Ancho', 3)],
    build: (p, g) => flat.leaf({ length: p.length, width: p.width, gauge: g }),
  },
  {
    id: 'petalo', category: 'planas', name: 'Pétalo', icon: 'petal',
    description: 'Pétalos sueltos para coser y armar flores grandes.',
    params: [num('length', 'Largo', 4), num('width', 'Ancho', 3)],
    build: (p, g) => flat.leaf({ length: p.length, width: p.width, gauge: g, kind: 'petalo' }),
  },
  {
    id: 'flor', category: 'planas', name: 'Flor', icon: 'flower',
    description: 'Flor plana de una pieza: centro y pétalos redondeados.',
    params: [
      select('points', 'Pétalos', 5, [5, 6, 7, 8].map((n) => ({ value: n, label: `${n} pétalos` }))),
      num('diameter', 'Tamaño', 8),
    ],
    build: (p, g) => flat.star({ points: Number(p.points), diameter: p.diameter, gauge: g, tip: 'petalo' }),
  },

  // ---------- 3D ----------
  {
    id: 'esfera', category: '3d', name: 'Esfera o bola', icon: 'sphere',
    description: 'Cabezas, pelotas, narices, cuerpos redondos.',
    params: [num('diameter', 'Diámetro', 7), check('head', 'Es una cabeza (indicar dónde van los ojos)', false)],
    build: (p, g) => solidPattern({ title: p.head ? 'Cabeza redonda' : 'Esfera', profile: profiles.sphere(p.diameter), gauge: g, head: p.head }),
  },
  {
    id: 'ovoide', category: '3d', name: 'Óvalo 3D / huevo', icon: 'egg',
    description: 'Cuerpos alargados, cabezas ovaladas, huevos de Pascua.',
    params: [
      num('width', 'Ancho', 6), num('height', 'Alto', 8),
      select('form', 'Forma', 'elipse', [{ value: 'elipse', label: 'Óvalo parejo' }, { value: 'huevo', label: 'Huevo (más ancho abajo)' }]),
      check('head', 'Es una cabeza (indicar dónde van los ojos)', false),
    ],
    build: (p, g) => solidPattern({ title: p.form === 'huevo' ? 'Huevo' : 'Óvalo 3D', profile: profiles.ellipsoid(p.width, p.height, p.form === 'huevo' ? 0.18 : 0), gauge: g, head: p.head }),
  },
  {
    id: 'tubo', category: '3d', name: 'Tubo o cilindro', icon: 'tube',
    description: 'Brazos, piernas, colas, cuellos, latas, macetas.',
    params: [
      num('diameter', 'Diámetro', 2.5), num('length', 'Largo', 6),
      select('start', 'Inicio', 'redondeado', [{ value: 'redondeado', label: 'Redondeado (como una mano)' }, { value: 'plano', label: 'Plano (como una lata)' }]),
      select('end', 'Final', 'abierto', ENDS),
    ],
    build: (p, g) => solidPattern({ title: 'Tubo', profile: profiles.tube(snap(p.diameter, g), p.length, p.start, p.end), gauge: g, closedEnd: p.end !== 'abierto', quantum: 6 }),
  },
  {
    id: 'capsula', category: '3d', name: 'Cápsula o salchicha', icon: 'capsule',
    description: 'Gusanos, dedos, panes, cuerpos de oruga.',
    params: [num('diameter', 'Diámetro', 3), num('length', 'Largo total', 8)],
    validate: (p) => (p.length < p.diameter ? 'El largo tiene que ser mayor que el diámetro.' : null),
    build: (p, g) => solidPattern({ title: 'Cápsula', profile: profiles.tube(snap(p.diameter, g), p.length, 'redondeado', 'redondeado'), gauge: g }),
  },
  {
    id: 'cono', category: '3d', name: 'Cono', icon: 'cone',
    description: 'Cuernos, orejas puntiagudas, sombreros de mago, zanahorias.',
    params: [
      num('diameter', 'Diámetro de la base', 3), num('height', 'Alto', 5),
      select('tip', 'Punta', 'aguda', [{ value: 'aguda', label: 'Aguda (empieza con 4 puntos)' }, { value: 'suave', label: 'Suave (empieza con 6 puntos)' }]),
      select('end', 'Base', 'abierto', ENDS.filter((e) => e.value !== 'redondeado')),
    ],
    build: (p, g) => solidPattern({
      title: 'Cono', profile: profiles.cone(p.diameter, p.height, p.end), gauge: g,
      start: p.tip === 'aguda' ? 4 : 6, quantum: p.tip === 'aguda' ? 2 : 3, closedEnd: p.end !== 'abierto',
    }),
  },
  {
    id: 'cupula', category: '3d', name: 'Media esfera o cúpula', icon: 'dome',
    description: 'Orejas redondas, hocicos, gorritos, caparazones.',
    params: [num('diameter', 'Diámetro de la boca', 5), num('depth', 'Profundidad', 2.5, { help: 'La mitad del diámetro da una media esfera exacta.' })],
    build: (p, g) => solidPattern({ title: 'Cúpula', profile: profiles.dome(p.diameter, p.depth), gauge: g, closedEnd: false }),
  },
  {
    id: 'gota', category: '3d', name: 'Gota', icon: 'drop',
    description: 'Gotas de lluvia, cebollas, llamas, ajos, cabezas de pájaro.',
    params: [num('width', 'Ancho', 5), num('height', 'Alto', 7)],
    build: (p, g) => solidPattern({ title: 'Gota', profile: profiles.drop(p.width, p.height), gauge: g, quantum: 3 }),
  },
  {
    id: 'cuerpo', category: '3d', name: 'Cuerpo con base plana', icon: 'body',
    description: 'Ancho abajo y más estrecho arriba: el cuerpo típico de un amigurumi sentado.',
    params: [
      num('bottom', 'Ancho de la base', 6), num('top', 'Ancho arriba (cuello)', 3.5), num('height', 'Alto', 7),
      select('end', 'Final', 'abierto', ENDS),
    ],
    build: (p, g) => solidPattern({ title: 'Cuerpo', profile: profiles.body(snap(p.bottom, g), snap(p.top, g), p.height, p.end), gauge: g, closedEnd: p.end !== 'abierto' }),
  },
  {
    id: 'corazon', category: '3d', name: 'Corazón', icon: 'heart',
    description: 'Corazón relleno: dos lóbulos que se unen y bajan hasta la punta.',
    params: [num('width', 'Ancho', 7, { min: 3 })],
    build: (p, g) => extra.heart({ width: p.width, gauge: g }),
  },
  {
    id: 'rosca', category: '3d', name: 'Rosca (donut)', icon: 'donut',
    description: 'Donas, flotadores, coronas, salvavidas.',
    params: [num('diameter', 'Diámetro total', 8, { min: 3 }), num('thickness', 'Grosor', 2.5)],
    validate: (p) => (p.thickness * 2 > p.diameter ? 'El grosor tiene que ser menos de la mitad del diámetro.' : null),
    build: (p, g) => extra.donut({ diameter: p.diameter, thickness: p.thickness, gauge: g }),
  },
  {
    id: 'pera', category: '3d', name: 'Pera', icon: 'pear',
    description: 'Peras, calabacines, muñecos tipo bolo y botellitas.',
    params: [num('width', 'Ancho', 6), num('height', 'Alto', 8)],
    validate: (p) => (p.height < p.width ? 'El alto tiene que ser mayor que el ancho.' : null),
    build: (p, g) => solidPattern({ title: 'Pera', profile: profiles.pear(p.width, p.height), gauge: g }),
  },
  {
    id: 'hongo', category: '3d', name: 'Hongo', icon: 'mushroom',
    description: 'Seta de tres piezas: sombrero, tapa de abajo y tallo.',
    params: [num('diameter', 'Ancho del sombrero', 7, { min: 3 })],
    build: (p, g) => composite(g, {
      title: 'Hongo', figure: 'hongo',
      size: `Medida aproximada: ${p.diameter} cm de ancho × ${Math.round(p.diameter * 9.5) / 10} cm de alto.`,
      parts: [
        { id: 'sombrero', title: 'Sombrero', shape: 'cupula', color: 'En rojo, si quieres el clásico con puntitos blancos.', params: { diameter: p.diameter, depth: p.diameter * 0.45 } },
        { id: 'tapa', title: 'Tapa de abajo', shape: 'circulo', color: 'En blanco o beige.', params: { diameter: p.diameter * 0.95 } },
        { id: 'tallo', title: 'Tallo', shape: 'tubo', color: 'En blanco o beige.', params: { diameter: p.diameter * 0.42, length: p.diameter * 0.55, start: 'plano', end: 'abierto' } },
      ],
      assembly: [
        { text: 'Sombrero: rellénalo y cose la tapa de abajo a su borde, punto por punto.', parts: ['sombrero', 'tapa'] },
        { text: 'Tallo: rellénalo bien y cóselo en el centro de la tapa de abajo.', parts: ['tallo', 'tapa'] },
        { text: 'Si quieres, cose círculos blancos pequeños o borda puntitos sobre el sombrero.', parts: ['sombrero'] },
      ],
    }),
  },
  {
    id: 'fresa', category: '3d', name: 'Fresa', icon: 'strawberry',
    description: 'Fresa rellena con su coronita de hojas.',
    params: [num('width', 'Ancho', 5, { min: 2.5 })],
    build: (p, g) => composite(g, {
      title: 'Fresa', figure: 'fresa',
      size: `Medida aproximada: ${p.width} cm de ancho × ${Math.round(p.width * 12) / 10} cm de alto.`,
      parts: [
        { id: 'fruta', title: 'Fruta', shape: 'gota', color: 'En rojo.', params: { width: p.width, height: p.width * 1.2 } },
        { id: 'hojas', title: 'Hojas', shape: 'estrella', color: 'En verde.', params: { points: 5, diameter: p.width * 0.85 } },
      ],
      assembly: [
        { text: 'Fruta: antes de cerrarla, borda puntitos amarillos o blancos repartidos (las semillas). Rellénala y ciérrala.', parts: ['fruta'] },
        { text: 'Hojas: cose la estrella verde centrada sobre la parte ancha de la fruta, dejando las puntas sueltas.', parts: ['hojas', 'fruta'] },
        { text: 'Si quieres un tallito, haz 5 cad, vuelve con 4 pd y cóselo en el centro de las hojas.', parts: ['hojas'] },
      ],
    }),
  },
  {
    id: 'zanahoria', category: '3d', name: 'Zanahoria', icon: 'carrot',
    description: 'Cono naranja con hojas verdes. Para conejos o comidita de juguete.',
    params: [num('diameter', 'Ancho arriba', 3, { min: 1.5 }), num('height', 'Largo', 8)],
    build: (p, g) => composite(g, {
      title: 'Zanahoria', figure: 'zanahoria',
      size: `Medida aproximada: ${p.diameter} cm de ancho × ${p.height} cm de largo.`,
      parts: [
        { id: 'raiz', title: 'Zanahoria', shape: 'cono', color: 'En naranja.', params: { diameter: p.diameter, height: p.height, tip: 'aguda', end: 'plano' } },
        { id: 'hojas', title: 'Hojas', shape: 'hoja', count: 3, color: 'En verde.', params: { length: Math.max(2, p.height * 0.4), width: Math.max(1, p.diameter * 0.45) } },
      ],
      assembly: [
        { text: 'Zanahoria: rellénala mientras tejes, antes de cerrar la base.', parts: ['raiz'] },
        { text: 'Si quieres, borda unas rayitas cortas cruzadas en el mismo naranja o en café.', parts: ['raiz'] },
        { text: 'Hojas: cose las 3 juntas, paradas, en el centro de la base plana.', parts: ['hojas', 'raiz'] },
      ],
    }),
  },
  {
    id: 'estrella-3d', category: '3d', name: 'Estrella rellena', icon: 'star',
    description: 'Dos estrellas planas cosidas y rellenas: adornos y cojines.',
    params: [
      select('points', 'Puntas', 5, [5, 6].map((n) => ({ value: n, label: `${n} puntas` }))),
      num('diameter', 'Tamaño (de punta a punta)', 10),
    ],
    build: (p, g) => composite(g, {
      title: 'Estrella rellena', figure: 'estrella',
      parts: [{ id: 'estrella', title: 'Estrella', shape: 'estrella', count: 2, params: { points: Number(p.points), diameter: p.diameter } }],
      assembly: [
        { text: 'Pon las dos estrellas una sobre otra, con el lado bonito hacia afuera.', parts: ['estrella'] },
        { parts: ['estrella'], text: 'Cóselas por el borde (o une con una vuelta de pb tomando las dos capas). Antes de cerrar la última punta, rellena todas las puntas y el centro.' },
      ],
    }),
  },
  {
    id: 'cojin', category: '3d', name: 'Cojín', icon: 'pillow',
    description: 'Dos piezas iguales cosidas y rellenas. Cojines, almohaditas y camitas.',
    params: [num('width', 'Ancho', 10), num('height', 'Alto', 10)],
    build: (p, g) => composite(g, {
      title: 'Cojín', figure: 'cojin',
      parts: [{ id: 'cara', title: 'Cara del cojín', shape: 'rectangulo', count: 2, params: { width: p.width, height: p.height } }],
      assembly: [
        { text: 'Pon las dos piezas una sobre otra, con el lado bonito hacia afuera.', parts: ['cara'] },
        { text: 'Une 3 lados con una vuelta de pb tomando las dos capas (pon 3 pb en cada esquina).', parts: ['cara'] },
        { text: 'Rellena y cierra el último lado de la misma forma.', parts: ['cara'] },
      ],
    }),
  },
  {
    id: 'cubo', category: '3d', name: 'Cubo', icon: 'cube',
    description: 'Dados, bloques, casitas. Se arma con 6 cuadrados.',
    params: [num('size', 'Lado', 5)],
    build: (p, g) => {
      const sq = flat.rectangle({ width: p.size, height: p.size, gauge: g, title: 'Cuadrado' })
      const total = sq.sections[0].rows.reduce((n, r) => n + r.count, 0) * 6
      return {
        ...sq,
        title: 'Cubo',
        sections: [{ ...sq.sections[0], title: 'Cuadrado (haz 6 iguales)', repeat: 6, outro: 'Corta la hebra dejando unos 30 cm en cada cuadrado para coserlos.' }],
        assembly: ['Cose 4 cuadrados en fila y une el último con el primero, formando un anillo.', 'Cose el quinto cuadrado como tapa de abajo.', 'Rellena y cose el sexto como tapa de arriba.'],
        size: sq.size.replace(/×.*/, '') + 'por cada lado.',
        meters: yarnMeters(total, g),
        stuffing: true,
      }
    },
  },
]

/** Figura hecha con varias piezas de otras figuras. */
function composite(g, { title, parts, assembly, size, figure }) {
  const { sections, built, meters } = combine(parts, g, { lookup: shapeById, build: generate })
  const first = built[parts[0].id]
  return {
    title,
    chart: null,
    sections,
    assembly,
    figure: figure ? compositeFigure(figure, parts) : null,
    size: size || first.size,
    meters,
    stuffing: true,
  }
}

// Gráfico de pixel art: no aparece en el catálogo, se crea desde su propia página.
SHAPES.push({
  id: 'grafico', category: 'pixel', name: 'Pixel art', icon: 'grid',
  description: 'Dibujo en cuadrícula tejido en tapestry o C2C.',
  params: ['w', 'h', 'cells', 'colors', 'technique', 'name'].map((id) => ({ id, type: 'data', default: PIXEL_DEFAULT[id] })),
  build: (p, g) => pixelPattern({ ...p, gauge: g }),
})

// El armador es una "figura" más: junta varias piezas en un solo patrón.
SHAPES.push({
  id: 'muneco', category: 'armador', name: 'Armador de amigurumi', icon: 'bear',
  description: 'Todas las piezas de un muñeco y cómo armarlo.',
  params: [
    select('modelo', 'Modelo', 'oso', Object.entries(MODELS).map(([value, m]) => ({ value, label: m.name }))),
    num('size', 'Alto total', 15, { min: 8, max: 40, help: 'Alto del muñeco sentado, de la cabeza a la base.' }),
    ...['orejas', 'hocico', 'cola', 'piernas'].map((id) => ({
      ...check(`con_${id}`, '', true),
      when: (p) => optionalParts(p.modelo).some((o) => o.id === id),
      labelFor: (p) => `Con ${optionalParts(p.modelo).find((o) => o.id === id)?.label.toLowerCase()}`,
    })),
  ],
  build: (p, g) => assemble(p, g, { lookup: shapeById, build: generate }),
})

export { MODELS }

// Partes de amigurumi: atajos con medidas ya pensadas.
export const PRESETS = [
  { id: 'cabeza', name: 'Cabeza', shape: 'esfera', icon: 'sphere', params: { diameter: 7, head: true }, description: 'Esfera con la posición de los ojos.' },
  { id: 'cabeza-ovalada', name: 'Cabeza ovalada', shape: 'ovoide', icon: 'egg', params: { width: 7, height: 6, form: 'elipse', head: true }, description: 'Más ancha que alta, muy kawaii.' },
  { id: 'cuerpo', name: 'Cuerpo', shape: 'cuerpo', icon: 'body', params: { bottom: 6, top: 3.5, height: 6, end: 'abierto' }, description: 'Base plana para que se siente.' },
  { id: 'brazo', name: 'Brazo', shape: 'tubo', icon: 'tube', params: { diameter: 1.8, length: 5, start: 'redondeado', end: 'abierto' }, description: 'Tubo delgado con mano redondeada.' },
  { id: 'pierna', name: 'Pierna', shape: 'tubo', icon: 'tube', params: { diameter: 2.5, length: 3.5, start: 'redondeado', end: 'abierto' }, description: 'Tubo corto con pie redondeado.' },
  { id: 'oreja-redonda', name: 'Oreja redonda', shape: 'cupula', icon: 'dome', params: { diameter: 2.5, depth: 1 }, description: 'Para osos, ratones y monos.' },
  { id: 'oreja-gato', name: 'Oreja puntiaguda', shape: 'cono', icon: 'cone', params: { diameter: 2.5, height: 2.5, tip: 'aguda', end: 'abierto' }, description: 'Para gatos, zorros y lobos.' },
  { id: 'hocico', name: 'Hocico', shape: 'cupula', icon: 'dome', params: { diameter: 3.5, depth: 1.5 }, description: 'Para perros, osos y ovejas.' },
  { id: 'cola', name: 'Cola', shape: 'cono', icon: 'cone', params: { diameter: 1.8, height: 4, tip: 'suave', end: 'abierto' }, description: 'Cola gordita que termina en punta.' },
  { id: 'cuerno', name: 'Cuerno', shape: 'cono', icon: 'cone', params: { diameter: 1.5, height: 3, tip: 'aguda', end: 'abierto' }, description: 'Para unicornios, toros y dragones.' },
  { id: 'nariz', name: 'Nariz', shape: 'esfera', icon: 'sphere', params: { diameter: 1.2, head: false }, description: 'Bolita pequeña.' },
  { id: 'mejilla', name: 'Mejilla', shape: 'circulo', icon: 'circle', params: { diameter: 1.5 }, description: 'Círculo pequeño en rosa.' },
  { id: 'oreja-conejo', name: 'Oreja de conejo', shape: 'tubo', icon: 'tube', params: { diameter: 1.8, length: 6, start: 'redondeado', end: 'abierto' }, description: 'Larga, sin relleno y aplanada.' },
  { id: 'oreja-caida', name: 'Oreja caída', shape: 'hoja', icon: 'leaf', params: { length: 4, width: 2.2 }, description: 'Plana, para perritos.' },
  { id: 'pico', name: 'Pico', shape: 'cono', icon: 'cone', params: { diameter: 1.5, height: 1.2, tip: 'aguda', end: 'abierto' }, description: 'Para pollitos, pingüinos y pájaros.' },
  { id: 'ala', name: 'Ala', shape: 'cupula', icon: 'dome', params: { diameter: 3.5, depth: 1 }, description: 'Ala redondeada que se aplana.' },
  { id: 'aleta', name: 'Aleta', shape: 'hoja', icon: 'leaf', params: { length: 4, width: 2 }, description: 'Para pingüinos, peces y focas.' },
  { id: 'suela', name: 'Suela o pie plano', shape: 'ovalo', icon: 'oval', params: { length: 3, width: 1.8 }, description: 'Para pies que se paran o zapatitos.' },
  { id: 'barriga', name: 'Barriga', shape: 'ovalo', icon: 'oval', params: { length: 5, width: 3.5 }, description: 'Óvalo para coser al frente en otro color.' },
  { id: 'colita', name: 'Colita pompón', shape: 'esfera', icon: 'sphere', params: { diameter: 2, head: false }, description: 'Bolita para conejos y ovejas.' },
  { id: 'melena', name: 'Melena o flequillo', shape: 'cupula', icon: 'dome', params: { diameter: 7, depth: 3 }, description: 'Gorrito que se cose sobre la cabeza como pelo.' },
]

export const shapeById = (id) => SHAPES.find((s) => s.id === id)
export const presetById = (id) => PRESETS.find((p) => p.id === id)

export function defaultParams(shape) {
  return Object.fromEntries(shape.params.map((p) => [p.id, p.default]))
}

/** Genera el patrón; devuelve { pattern } o { error }. */
export function generate(shapeId, params, gauge) {
  const shape = shapeById(shapeId)
  if (!shape) return { error: 'Figura desconocida.' }
  const p = { ...defaultParams(shape), ...params }
  for (const def of shape.params) {
    if (def.type === 'number') {
      const v = Number(p[def.id])
      if (!Number.isFinite(v) || v < def.min || v > def.max) return { error: `${def.label}: escribe un número entre ${def.min} y ${def.max}.` }
      p[def.id] = v
    }
  }
  const msg = shape.validate?.(p)
  if (msg) return { error: msg }
  try {
    const pattern = shape.build(p, gauge)
    pattern.gaugeText = describeGauge(gauge)
    return { pattern, params: p }
  } catch (e) {
    return { error: `No se pudo calcular con esas medidas: ${e.message}` }
  }
}
