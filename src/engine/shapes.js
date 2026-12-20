// Catálogo de figuras que la página sabe generar.
import * as flat from './flat.js'
import { solidPattern, profiles } from './solids.js'
import * as extra from './extra.js'
import { MODELS, assemble, combine, optionalParts, modelParts, VARIANTS, EXTRAS, SLOT_NAMES } from './assembler.js'
import { pixelPattern, PIXEL_DEFAULT, colorById } from './pixel.js'
import { mosaicPattern, MOSAIC_DEFAULT } from './mosaic.js'
import { compositeFigure } from './figure.js'
import { granny, GRANNY_SHAPES, FIGURE_CENTERS, JOINS } from './granny.js'
import * as motif from './motifs.js'
import * as motif2 from './motifs2.js'
import * as more from './moreFlat.js'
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

const STYLE = select('estilo', 'Estilo', 'liso', [
  { value: 'liso', label: 'Maciza (punto alto, como un posavasos)' },
  { value: 'granny', label: 'Granny (calado, con grupos de puntos altos)' },
], 'El granny se teje con grupos de 3 puntos altos separados por cadenetas.')
// Figuras que pueden ir solas o al centro de un granny square.
const FIG_STYLE = select('estilo', 'Cómo la quieres', 'liso', [
  { value: 'liso', label: 'Sola' },
  { value: 'granny', label: 'Al centro de un granny square' },
], 'En el granny, la figura se teje al centro y unas vueltas de puntos altos la vuelven cuadrada.')
// Las piezas de amigurumi (armador, figuras de varias piezas) se tejen en punto bajo, como en los patrones de amigurumi.
const PIEZA = { id: 'pieza', type: 'data', default: false }
const isPieza = (p) => !!p.pieza
const GRANNY_COLORS = select('colores', 'Colores', 'uno', [
  { value: 'uno', label: 'Un solo color' },
  { value: 'alterna', label: 'Dos colores, alternando cada vuelta' },
  { value: 'cada', label: 'Un color distinto en cada vuelta' },
  { value: 'centro', label: 'El centro de un color y el resto de otro' },
])
const isGranny = (p) => p.estilo === 'granny'
const whenGranny = (def) => ({ ...def, when: (p) => isGranny(p) && !isPieza(p) })
const asStyle = (def) => ({ ...def, when: (p) => !isPieza(p) })
const BORDER = { ...select('borde', 'Borde decorativo', 'ninguno', motif2.BORDER_OPTIONS, 'Una última vuelta con textura alrededor de la pieza.'), when: (p) => !isGranny(p) && !isPieza(p) }
const SQUARE_WIDTH = (def) => whenGranny(num('width', 'Ancho del cuadrado', def, { min: 6, max: 80 }))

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
    description: 'Posavasos, tapetes y apliques, en punto alto como en los patrones clásicos.',
    params: [num('diameter', 'Diámetro', 8), asStyle(STYLE), whenGranny(GRANNY_COLORS), BORDER, PIEZA],
    build: (p, g) => (isPieza(p) ? flat.circle({ diameter: p.diameter, gauge: g })
      : isGranny(p) ? granny({ shape: 'circulo', width: p.diameter, colors: p.colores, gauge: g })
        : motif2.withBorder(motif.solidCircle({ diameter: p.diameter, gauge: g }), p.borde, g)),
  },
  {
    id: 'hexagono', category: 'planas', name: 'Hexágono y polígonos', icon: 'hexagon',
    description: 'Hexágono, pentágono u octágono. Se unen varios para mantas o pelotas.',
    params: [
      select('sides', 'Lados', 6, [{ value: 5, label: '5 lados (pentágono)' }, { value: 6, label: '6 lados (hexágono)' }, { value: 8, label: '8 lados (octágono)' }]),
      num('diameter', 'Ancho', 8),
      asStyle(STYLE), whenGranny(GRANNY_COLORS), BORDER, PIEZA,
    ],
    validate: (p) => (isGranny(p) && !isPieza(p) && Number(p.sides) !== 6 ? 'En granny está el hexágono (6 lados). Elige 6 lados o el estilo macizo.' : null),
    build: (p, g) => (isPieza(p) ? flat.circle({ diameter: p.diameter, gauge: g, hexagon: true, sides: Number(p.sides) || 6 })
      : isGranny(p) ? granny({ shape: 'hexagono', width: p.diameter, colors: p.colores, gauge: g })
        : motif2.withBorder(motif.solidPolygon({ sides: Number(p.sides) || 6, apothem: p.diameter / 2, gauge: g }), p.borde, g, { sides: Number(p.sides) || 6 })),
  },
  {
    id: 'semicirculo', category: 'planas', name: 'Medio círculo', icon: 'half',
    description: 'Arcoíris, abanicos, orejas planas y caparazones.',
    params: [num('diameter', 'Ancho', 8)],
    build: (p, g) => motif2.semicirclePa({ diameter: p.diameter, gauge: g }),
  },
  {
    id: 'aro', category: 'planas', name: 'Aro plano', icon: 'ring',
    description: 'Un anillo con agujero: marcos, coronas, ruedas y portavasos calados.',
    params: [num('diameter', 'Diámetro total', 8, { min: 2 }), num('hole', 'Agujero del medio', 3, { min: 0.5 })],
    validate: (p) => (p.hole >= p.diameter - 0.5 ? 'El agujero tiene que ser más chico que el diámetro total.' : null),
    build: (p, g) => motif2.ringPa({ diameter: p.diameter, hole: p.hole, gauge: g }),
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
    params: [{ ...num('width', 'Ancho', 5, { min: 2 }), when: (p) => !isGranny(p) || isPieza(p) }, asStyle(FIG_STYLE), whenGranny(num('width_sq', 'Ancho del cuadrado', 12, { min: 6, max: 80 })), whenGranny(GRANNY_COLORS), PIEZA],
    build: (p, g) => (isPieza(p) ? flat.flatHeart({ width: p.width, gauge: g })
      : isGranny(p) ? granny({ shape: 'cuadrado', center: 'corazon', width: p.width_sq, colors: p.colores, gauge: g })
        : motif.heartMotif({ width: p.width, gauge: g })),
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
    description: 'Se teje desde el centro en punto alto. Ideal para cuadritos que luego se unen.',
    params: [num('size', 'Lado', 8), asStyle(STYLE), whenGranny(GRANNY_COLORS), BORDER, PIEZA],
    build: (p, g) => (isPieza(p) ? flat.squareRounds({ size: p.size, gauge: g })
      : isGranny(p) ? granny({ shape: 'cuadrado', width: p.size, colors: p.colores, gauge: g })
        : motif2.withBorder(motif.solidPolygon({ sides: 4, apothem: p.size / 2, gauge: g }), p.borde, g, { sides: 4 })),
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
    params: [num('base', 'Lado', 8), { ...num('height', 'Alto', 5), when: isPieza }, asStyle(STYLE), whenGranny(GRANNY_COLORS), BORDER, PIEZA],
    build: (p, g) => (isPieza(p) ? flat.triangle({ base: p.base, height: p.height, gauge: g })
      : isGranny(p) ? granny({ shape: 'triangulo', width: p.base, colors: p.colores, gauge: g })
        : motif2.withBorder(motif.solidPolygon({ sides: 3, apothem: p.base / (2 * Math.sqrt(3)), gauge: g }), p.borde, g, { sides: 3 })),
  },
  {
    id: 'estrella', category: 'planas', name: 'Estrella', icon: 'star',
    description: 'Adornos, apliques y móviles.',
    params: [
      select('points', 'Puntas', 5, [4, 5, 6, 7, 8].map((n) => ({ value: n, label: `${n} puntas${n === 4 || n === 8 ? ' (la mejor para granny)' : ''}` }))),
      { ...num('diameter', 'Tamaño (de punta a punta)', 8), when: (p) => !isGranny(p) || isPieza(p) },
      asStyle(FIG_STYLE), SQUARE_WIDTH(12), whenGranny(GRANNY_COLORS), PIEZA,
    ],
    build: (p, g) => (isPieza(p) ? flat.star({ points: Number(p.points), diameter: p.diameter, gauge: g })
      : isGranny(p) ? granny({ shape: 'cuadrado', center: 'estrella', points: Number(p.points), width: p.width, colors: p.colores, gauge: g })
        : motif.chainStar({ points: Number(p.points), diameter: p.diameter, gauge: g })),
  },

  {
    id: 'granny', category: 'planas', name: 'Granny square y mantas', icon: 'granny',
    description: 'El cuadrado calado clásico (o triángulo, hexágono, círculo), en colores por vuelta. Une varios para una manta.',
    params: [
      select('forma', 'Forma', 'cuadrado', Object.entries(GRANNY_SHAPES).map(([value, d]) => ({ value, label: d.name }))),
      { ...select('centro', 'Centro', 'clasico', [
        { value: 'clasico', label: 'Clásico (grupos desde el centro)' },
        { value: 'circulo', label: 'Círculo en el cuadrado' },
        ...Object.entries(FIGURE_CENTERS).map(([value, name]) => ({ value, label: `${name} al centro` })),
      ]), when: (p) => p.forma === 'cuadrado' },
      { ...select('points', 'Puntas o pétalos', 4, [4, 5, 6, 8].map((n) => ({ value: n, label: `${n}` }))), when: (p) => p.forma === 'cuadrado' && (p.centro === 'estrella' || p.centro === 'flor'), help: 'Con 4 u 8 las puntas coinciden con las esquinas y el cuadrado queda más parejo.' },
      num('width', 'Ancho de cada pieza', 10, { min: 4, max: 80 }),
      GRANNY_COLORS,
      num('cols', 'Piezas a lo ancho', 1, { min: 1, max: 30, step: 1, unit: 'piezas', help: 'Para una manta: cuántos cuadros a lo ancho y a lo alto. Deja 1 × 1 para una sola pieza.' }),
      num('rows', 'Piezas a lo alto', 1, { min: 1, max: 30, step: 1, unit: 'piezas' }),
      { ...select('union', 'Cómo unir los cuadros', 'cosido', Object.entries(JOINS).map(([value, label]) => ({ value, label }))), when: (p) => Math.round(p.cols) * Math.round(p.rows) > 1 },
      select('borde', 'Borde final', 'ninguno', motif2.BORDER_OPTIONS, 'Una vuelta con textura alrededor de la pieza o de toda la manta.'),
    ],
    build: (p, g) => granny({ shape: p.forma, center: p.centro, points: Number(p.points), join: p.union, border: p.borde, width: p.width, colors: p.colores, cols: Math.round(p.cols), rows: Math.round(p.rows), gauge: g }),
  },
  {
    id: 'nube', category: 'planas', name: 'Nube', icon: 'cloud',
    description: 'Óvalo con bolitas arriba. Para móviles, cojines y apliques de bebé.',
    params: [num('width', 'Ancho', 10, { min: 5 })],
    build: (p, g) => more.cloud({ width: p.width, gauge: g }),
  },
  {
    id: 'luna', category: 'planas', name: 'Luna', icon: 'moon',
    description: 'Luna creciente. Para móviles, cojines y decoración de cuarto.',
    params: [num('size', 'Alto (de punta a punta)', 10, { min: 4 })],
    build: (p, g) => motif2.moonChain({ size: p.size, gauge: g }),
  },
  {
    id: 'sol', category: 'planas', name: 'Sol', icon: 'sun',
    description: 'Círculo con rayos tejidos en la misma pieza.',
    params: [num('diameter', 'Tamaño (de punta a punta)', 10, { min: 4 })],
    build: (p, g) => motif.chainSun({ diameter: p.diameter, gauge: g }),
  },
  {
    id: 'arcoiris', category: 'planas', name: 'Arcoíris', icon: 'rainbow',
    description: 'Medio círculo con franjas de colores.',
    params: [num('diameter', 'Ancho', 12, { min: 4 }), select('bands', 'Franjas', 6, [3, 4, 5, 6].map((n) => ({ value: n, label: `${n} colores` })))],
    build: (p, g) => motif2.rainbowPa({ diameter: p.diameter, bands: Number(p.bands), gauge: g }),
  },
  {
    id: 'gota-plana', category: 'planas', name: 'Gota plana', icon: 'drop',
    description: 'Gotas de lluvia para móviles y llamas de vela.',
    params: [num('width', 'Ancho', 4), num('height', 'Alto', 6)],
    validate: (p) => (p.height < p.width ? 'El alto tiene que ser mayor que el ancho.' : null),
    build: (p, g) => motif2.dropPa({ width: p.width, height: p.height, gauge: g }),
  },
  {
    id: 'pez', category: 'planas', name: 'Pez', icon: 'fish',
    description: 'Pececito de lado con su cola. Para móviles y apliques.',
    params: [num('length', 'Largo', 10, { min: 5 })],
    build: (p, g) => more.fish({ length: p.length, gauge: g }),
  },
  {
    id: 'mariposa', category: 'planas', name: 'Mariposa', icon: 'butterfly',
    description: 'Cuatro alas tejidas en un anillo mágico. Aplique para ropa, ganchos y tarjetas.',
    params: [num('width', 'Ancho (de ala a ala)', 5, { min: 2 })],
    build: (p, g) => motif.butterfly({ width: p.width, gauge: g }),
  },
  {
    id: 'huella', category: 'planas', name: 'Huella de patita', icon: 'paw',
    description: 'Almohadilla y cuatro deditos. Para mascotas, cojines y llaveros.',
    params: [num('width', 'Ancho', 8, { min: 4 })],
    build: (p, g) => composite(g, {
      title: 'Huella de patita', figure: 'huella', flat: true,
      size: `Medida aproximada: ${p.width} cm de ancho × ${Math.round(p.width * 10) / 10} cm de alto.`,
      parts: [
        { id: 'almohadilla', title: 'Almohadilla', shape: 'ovalo', params: { length: p.width * 0.62, width: p.width * 0.48 } },
        { id: 'dedos', title: 'Dedos', shape: 'circulo', count: 4, params: { diameter: p.width * 0.24 } },
      ],
      assembly: [
        { text: 'Acomoda la almohadilla acostada (el lado largo de lado a lado).', parts: ['almohadilla'] },
        { text: 'Cose los 4 dedos en arco por encima de la almohadilla: los dos del medio un poco más arriba que los de los lados.', parts: ['dedos', 'almohadilla'] },
        { text: 'Si es para un cojín o una manta, cose todo sobre la tela con puntadas cortas por el borde.', parts: ['dedos', 'almohadilla'] },
      ],
    }),
  },
  {
    id: 'hoja', category: 'planas', name: 'Hoja', icon: 'leaf',
    description: 'Hojas para flores, frutas, coronas y plantitas.',
    params: [num('length', 'Largo', 6), num('width', 'Ancho', 3), PIEZA],
    build: (p, g) => (isPieza(p) ? flat.leaf({ length: p.length, width: p.width, gauge: g }) : motif.chainLeaf({ length: p.length, width: p.width, gauge: g })),
  },
  {
    id: 'petalo', category: 'planas', name: 'Pétalo', icon: 'petal',
    description: 'Pétalos sueltos para coser y armar flores grandes.',
    params: [num('length', 'Largo', 4), num('width', 'Ancho', 3), PIEZA],
    build: (p, g) => (isPieza(p) ? flat.leaf({ length: p.length, width: p.width, gauge: g, kind: 'petalo' }) : motif.chainLeaf({ length: p.length, width: p.width, gauge: g, kind: 'petalo' })),
  },
  {
    id: 'flor', category: 'planas', name: 'Flor', icon: 'flower',
    description: 'Flor plana de una pieza: centro y pétalos redondeados.',
    params: [
      select('points', 'Pétalos', 5, [4, 5, 6, 7, 8].map((n) => ({ value: n, label: `${n} pétalos` }))),
      { ...num('diameter', 'Tamaño', 5), when: (p) => !isGranny(p) || isPieza(p) },
      asStyle(FIG_STYLE), SQUARE_WIDTH(12), whenGranny(GRANNY_COLORS), PIEZA,
    ],
    build: (p, g) => (isPieza(p) ? flat.star({ points: Number(p.points), diameter: p.diameter, gauge: g, tip: 'petalo' })
      : isGranny(p) ? granny({ shape: 'cuadrado', center: 'flor', points: Number(p.points), width: p.width, colors: p.colores, gauge: g })
        : motif.loopFlower({ petals: Number(p.points), diameter: p.diameter, gauge: g })),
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
    id: 'manzana', category: '3d', name: 'Manzana', icon: 'apple',
    description: 'Manzana redonda con hoyitos, tallo y hoja.',
    params: [num('diameter', 'Ancho', 6, { min: 3 })],
    build: (p, g) => composite(g, {
      title: 'Manzana', figure: 'manzana',
      size: `Medida aproximada: ${p.diameter} cm de ancho.`,
      parts: [
        { id: 'fruta', title: 'Manzana', shape: 'manzana-cuerpo', color: 'En rojo o verde.', params: { diameter: p.diameter } },
        { id: 'tallo', title: 'Tallo', shape: 'tubo', color: 'En café.', params: { diameter: Math.max(0.6, p.diameter * 0.12), length: p.diameter * 0.25, start: 'plano', end: 'abierto' } },
        { id: 'hoja', title: 'Hoja', shape: 'hoja', color: 'En verde.', params: { length: p.diameter * 0.45, width: p.diameter * 0.22 } },
      ],
      assembly: [
        { text: 'Manzana: rellénala bien antes de cerrar. Para marcar los hoyitos, pasa la aguja lanera del centro de arriba al centro de abajo y tira un poco; repite 2 veces y remata.', parts: ['fruta'] },
        { text: 'Tallo: cóselo en el hoyito de arriba.', parts: ['tallo', 'fruta'] },
        { text: 'Hoja: cósela al lado del tallo.', parts: ['hoja', 'fruta'] },
      ],
    }),
  },
  {
    id: 'calabaza', category: '3d', name: 'Calabaza', icon: 'pumpkin',
    description: 'Calabaza achatada con gajos, tallo y hoja. Para otoño y Halloween.',
    params: [num('diameter', 'Ancho', 8, { min: 4 })],
    build: (p, g) => composite(g, {
      title: 'Calabaza', figure: 'calabaza',
      size: `Medida aproximada: ${p.diameter} cm de ancho × ${Math.round(p.diameter * 7) / 10} cm de alto.`,
      parts: [
        { id: 'fruta', title: 'Calabaza', shape: 'ovoide', color: 'En naranja.', params: { width: p.diameter, height: p.diameter * 0.7, form: 'elipse' } },
        { id: 'tallo', title: 'Tallo', shape: 'tubo', color: 'En café o verde.', params: { diameter: Math.max(0.8, p.diameter * 0.18), length: p.diameter * 0.22, start: 'plano', end: 'abierto' } },
        { id: 'hoja', title: 'Hoja', shape: 'hoja', color: 'En verde.', params: { length: p.diameter * 0.4, width: p.diameter * 0.2 } },
      ],
      assembly: [
        { text: 'Calabaza: rellénala y ciérrala. Con una hebra larga del mismo color (o café), pasa por fuera del centro de abajo al de arriba y vuelve a entrar por abajo, tirando: así marcas un gajo. Repítelo 6 veces alrededor.', parts: ['fruta'] },
        { text: 'Tallo: rellénalo un poco y cóselo en el centro de arriba, tapando las hebras.', parts: ['tallo', 'fruta'] },
        { text: 'Hoja: cósela al lado del tallo.', parts: ['hoja', 'fruta'] },
      ],
    }),
  },
  {
    id: 'aguacate', category: '3d', name: 'Aguacate', icon: 'avocado',
    description: 'Aguacate con su hueso. Comidita de juguete o llavero.',
    params: [num('width', 'Ancho', 6, { min: 3 })],
    build: (p, g) => composite(g, {
      title: 'Aguacate', figure: 'aguacate',
      size: `Medida aproximada: ${p.width} cm de ancho × ${Math.round(p.width * 13) / 10} cm de alto.`,
      parts: [
        { id: 'cuerpo', title: 'Aguacate', shape: 'pera', color: 'En verde claro (si quieres la cáscara, teje las últimas 3 vueltas en verde oscuro).', params: { width: p.width, height: p.width * 1.3 } },
        { id: 'hueso', title: 'Hueso', shape: 'esfera', color: 'En café.', params: { diameter: p.width * 0.48, head: false } },
      ],
      assembly: [
        { text: 'Aguacate: rellénalo bien y ciérralo.', parts: ['cuerpo'] },
        { text: 'Hueso: rellénalo y cóselo al frente, en la parte ancha, hundido hasta la mitad.', parts: ['hueso', 'cuerpo'] },
        { text: 'Si quieres una carita, borda los ojos arriba del hueso y una sonrisa.', parts: ['cuerpo'] },
      ],
    }),
  },
  {
    id: 'helado', category: '3d', name: 'Helado', icon: 'icecream',
    description: 'Barquilla con su bola de helado, chorreado y cereza.',
    params: [num('width', 'Ancho de la bola', 5, { min: 3 })],
    build: (p, g) => composite(g, {
      title: 'Helado', figure: 'helado',
      size: `Medida aproximada: ${p.width} cm de ancho × ${Math.round(p.width * 25) / 10} cm de alto.`,
      parts: [
        { id: 'cono', title: 'Barquilla', shape: 'cono', color: 'En beige o café claro.', params: { diameter: p.width * 0.9, height: p.width * 1.35, tip: 'aguda', end: 'abierto' } },
        { id: 'bola', title: 'Bola de helado', shape: 'esfera', color: 'En rosado, blanco o café.', params: { diameter: p.width, head: false } },
        { id: 'chorreado', title: 'Chorreado', shape: 'flor', color: 'En el mismo color de la bola.', params: { points: 8, diameter: p.width * 1.15 } },
        { id: 'cereza', title: 'Cereza', shape: 'esfera', color: 'En rojo.', params: { diameter: Math.max(1, p.width * 0.26), head: false } },
      ],
      assembly: [
        { text: 'Barquilla: rellénala. Si quieres, borda líneas cruzadas en café.', parts: ['cono'] },
        { text: 'Bola: rellénala y cósela sobre la boca de la barquilla.', parts: ['bola', 'cono'] },
        { text: 'Chorreado: ponlo sobre la unión, como si el helado se derritiera, y cóselo por el centro.', parts: ['chorreado', 'bola'] },
        { text: 'Cereza: cósela arriba de todo.', parts: ['cereza', 'bola'] },
      ],
    }),
  },
  {
    id: 'cupcake', category: '3d', name: 'Cupcake', icon: 'cupcake',
    description: 'Ponquecito con su capacillo, crema y cereza.',
    params: [num('width', 'Ancho', 6, { min: 3 })],
    build: (p, g) => composite(g, {
      title: 'Cupcake', figure: 'cupcake',
      size: `Medida aproximada: ${p.width} cm de ancho × ${Math.round(p.width * 12) / 10} cm de alto.`,
      parts: [
        { id: 'capacillo', title: 'Capacillo', shape: 'tubo', color: 'En el color del papel (rosado, celeste…).', params: { diameter: p.width * 0.9, length: p.width * 0.55, start: 'plano', end: 'abierto' } },
        { id: 'crema', title: 'Crema', shape: 'cupula', color: 'En blanco, rosado o café.', params: { diameter: p.width, depth: p.width * 0.5 } },
        { id: 'cereza', title: 'Cereza', shape: 'esfera', color: 'En rojo.', params: { diameter: Math.max(1, p.width * 0.25), head: false } },
      ],
      assembly: [
        { text: 'Capacillo: rellénalo hasta arriba. Si quieres que parezca de papel, teje las vueltas del costado por la hebra de atrás.', parts: ['capacillo'] },
        { text: 'Crema: ponla sobre el capacillo, rellena lo que falte y cose el borde de la crema un poquito por fuera del capacillo.', parts: ['crema', 'capacillo'] },
        { text: 'Cereza: cósela arriba. Puedes bordar "chispitas" de colores sobre la crema.', parts: ['cereza', 'crema'] },
      ],
    }),
  },
  {
    id: 'cactus', category: '3d', name: 'Cactus en maceta', icon: 'cactus',
    description: 'Cactus con dos brazos, florcita y su maceta con tierra.',
    params: [num('height', 'Alto total', 12, { min: 6 })],
    build: (p, g) => {
      const H = p.height
      return composite(g, {
        title: 'Cactus en maceta', figure: 'cactus',
        size: `Medida aproximada: ${H} cm de alto.`,
        parts: [
          { id: 'maceta', title: 'Maceta', shape: 'tubo', color: 'En terracota, café o el color que quieras.', params: { diameter: H * 0.38, length: H * 0.3, start: 'plano', end: 'abierto' } },
          { id: 'tierra', title: 'Tierra', shape: 'circulo', color: 'En café oscuro.', params: { diameter: H * 0.36 } },
          { id: 'tronco', title: 'Cactus', shape: 'capsula', color: 'En verde.', params: { diameter: H * 0.26, length: H * 0.62 } },
          { id: 'brazos', title: 'Brazos', shape: 'capsula', count: 2, color: 'En verde.', params: { diameter: H * 0.12, length: H * 0.25 } },
          { id: 'flor', title: 'Florcita', shape: 'flor', color: 'En rosado o amarillo.', params: { points: 5, diameter: Math.max(2, H * 0.18) } },
        ],
        assembly: [
          { text: 'Maceta: rellénala casi hasta arriba (pon algo de peso en el fondo, como una bolsita con arroz, si quieres que se pare firme).', parts: ['maceta'] },
          { text: 'Cactus: rellénalo y cóselo parado en el centro de la tierra. Luego cose la tierra en la boca de la maceta.', parts: ['tronco', 'tierra', 'maceta'] },
          { text: 'Brazos: rellénalos, dóblalos hacia arriba con un par de puntadas y cóselos a los lados del cactus, uno más alto que el otro.', parts: ['brazos', 'tronco'] },
          { text: 'Florcita: cósela arriba. Puedes bordar espinitas con hilo blanco o amarillo (puntadas cortas en V).', parts: ['flor', 'tronco'] },
        ],
      })
    },
  },
  {
    id: 'nube-3d', category: '3d', name: 'Nube rellena', icon: 'cloud',
    description: 'Dos nubes cosidas y rellenas: cojín, sonajero o móvil.',
    params: [num('width', 'Ancho', 12, { min: 5 })],
    build: (p, g) => composite(g, {
      title: 'Nube rellena', figure: 'nube',
      parts: [{ id: 'nube', title: 'Nube', shape: 'nube', count: 2, color: 'En blanco o celeste.', params: { width: p.width } }],
      assembly: [
        { text: 'Si quieres una carita, borda los ojos y la sonrisa en una de las nubes antes de unirlas.', parts: ['nube'] },
        { text: 'Pon las dos nubes una sobre otra y cóselas por el borde (o une con pb tomando las dos capas). Rellena antes de cerrar.', parts: ['nube'] },
      ],
    }),
  },
  {
    id: 'luna-3d', category: '3d', name: 'Luna rellena', icon: 'moon',
    description: 'Dos lunas cosidas y rellenas, para móviles y cojines.',
    params: [num('size', 'Alto', 12, { min: 5 })],
    build: (p, g) => composite(g, {
      title: 'Luna rellena', figure: 'luna',
      parts: [{ id: 'luna', title: 'Luna', shape: 'luna', count: 2, color: 'En amarillo, crema o gris.', params: { size: p.size } }],
      assembly: [
        { text: 'Borda una carita dormida en una de las lunas (dos rayitas curvas y una sonrisa), si quieres.', parts: ['luna'] },
        { text: 'Une las dos lunas por el borde con pb tomando las dos capas. Rellena las puntas con poquito relleno antes de cerrar.', parts: ['luna'] },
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
function composite(g, { title, parts, assembly, size, figure, flat: isFlat = false }) {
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
    stuffing: !isFlat,
  }
}

// Piezas que solo se usan dentro de otras figuras (no aparecen en el catálogo).
SHAPES.push(
  {
    id: 'ala-mariposa', category: 'interna', name: 'Ala de mariposa', icon: 'leaf',
    params: [num('width', 'Ancho', 4.5), num('height', 'Alto', 4.2)],
    build: (p, g) => more.wing({ width: p.width, height: p.height, gauge: g }),
  },
  {
    id: 'manzana-cuerpo', category: 'interna', name: 'Manzana', icon: 'apple',
    params: [num('diameter', 'Ancho', 6)],
    build: (p, g) => solidPattern({ title: 'Manzana', profile: profiles.apple(p.diameter), gauge: g }),
  },
)

// Gráfico de pixel art: no aparece en el catálogo, se crea desde su propia página.
SHAPES.push({
  id: 'grafico', category: 'pixel', name: 'Pixel art', icon: 'grid',
  description: 'Dibujo en cuadrícula tejido en tapestry o C2C.',
  params: ['w', 'h', 'cells', 'colors', 'technique', 'name'].map((id) => ({ id, type: 'data', default: PIXEL_DEFAULT[id] })),
  build: (p, g) => pixelPattern({ ...p, gauge: g }),
})

// Mosaico overlay: tampoco aparece en el catálogo, tiene su propia página.
SHAPES.push({
  id: 'mosaico', category: 'pixel', name: 'Mosaico overlay', icon: 'grid',
  description: 'Dibujo de dos colores tejido en mosaico overlay.',
  params: ['w', 'h', 'cells', 'colors', 'bands', 'edge', 'left', 'finish', 'name'].map((id) => ({ id, type: 'data', default: MOSAIC_DEFAULT[id] })),
  build: (p, g) => mosaicPattern({ ...p, gauge: g }),
})

// El armador es una "figura" más: junta varias piezas en un solo patrón.
SHAPES.push({
  id: 'muneco', category: 'armador', name: 'Armador de amigurumi', icon: 'bear',
  description: 'Todas las piezas de un muñeco y cómo armarlo.',
  params: [
    select('modelo', 'Modelo', 'oso', Object.entries(MODELS).map(([value, m]) => ({ value, label: m.name }))),
    num('size', 'Alto total', 15, { min: 8, max: 40, help: 'Alto del muñeco sentado, de la cabeza a la base.' }),
    ...['orejas', 'hocico', 'cola', 'piernas', 'puas', 'mejillas', 'barriga'].map((id) => ({
      ...check(`con_${id}`, '', true),
      when: (p) => optionalParts(p.modelo).some((o) => o.id === id) && (!p[`v_${id}`] || p[`v_${id}`] === 'modelo'),
      labelFor: (p) => `Con ${optionalParts(p.modelo).find((o) => o.id === id)?.label.toLowerCase()}`,
    })),
    // Personalizar: cambiar piezas por las de otro animal, agregar accesorios y elegir colores.
    ...Object.entries(VARIANTS).map(([slot, vs]) => ({
      ...select(`v_${slot}`, SLOT_NAMES[slot], 'modelo', [
        { value: 'modelo', label: 'Las del modelo' },
        ...Object.entries(vs).map(([value, v]) => ({ value, label: v.label })),
      ]),
      group: 'Personalizar',
      labelFor: (p) => (MODELS[p.modelo]?.parts.some((x) => x.id === slot) ? SLOT_NAMES[slot] : `${SLOT_NAMES[slot]} (este modelo no tiene: elige para agregar)`),
    })),
    ...Object.entries(EXTRAS).map(([id, x]) => ({
      ...check(`x_${id}`, `Agregar: ${x.label.toLowerCase()}`, false),
      group: 'Personalizar',
      when: (p) => !MODELS[p.modelo]?.parts.some((q) => q.id === (x.part.id || id)),
    })),
    {
      id: 'colores', label: 'Color de cada pieza', type: 'partColors', default: {}, group: 'Personalizar',
      partsFor: (p) => modelParts(p).map((q) => ({ id: q.id, title: q.title })),
    },
  ],
  build: (p, g) => assemble(p, g, { lookup: shapeById, build: generate, colorById }),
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
  { id: 'mejilla', name: 'Mejilla', shape: 'circulo', icon: 'circle', params: { pieza: true, diameter: 1.5 }, description: 'Círculo pequeño en rosa.' },
  { id: 'oreja-conejo', name: 'Oreja de conejo', shape: 'tubo', icon: 'tube', params: { diameter: 1.8, length: 6, start: 'redondeado', end: 'abierto' }, description: 'Larga, sin relleno y aplanada.' },
  { id: 'oreja-caida', name: 'Oreja caída', shape: 'hoja', icon: 'leaf', params: { pieza: true, length: 4, width: 2.2 }, description: 'Plana, para perritos.' },
  { id: 'pico', name: 'Pico', shape: 'cono', icon: 'cone', params: { diameter: 1.5, height: 1.2, tip: 'aguda', end: 'abierto' }, description: 'Para pollitos, pingüinos y pájaros.' },
  { id: 'ala', name: 'Ala', shape: 'cupula', icon: 'dome', params: { diameter: 3.5, depth: 1 }, description: 'Ala redondeada que se aplana.' },
  { id: 'aleta', name: 'Aleta', shape: 'hoja', icon: 'leaf', params: { pieza: true, length: 4, width: 2 }, description: 'Para pingüinos, peces y focas.' },
  { id: 'suela', name: 'Suela o pie plano', shape: 'ovalo', icon: 'oval', params: { length: 3, width: 1.8 }, description: 'Para pies que se paran o zapatitos.' },
  { id: 'barriga', name: 'Barriga', shape: 'ovalo', icon: 'oval', params: { length: 5, width: 3.5 }, description: 'Óvalo para coser al frente en otro color.' },
  { id: 'colita', name: 'Colita pompón', shape: 'esfera', icon: 'sphere', params: { diameter: 2, head: false }, description: 'Bolita para conejos y ovejas.' },
  { id: 'melena', name: 'Melena o flequillo', shape: 'cupula', icon: 'dome', params: { diameter: 7, depth: 3 }, description: 'Gorrito que se cose sobre la cabeza como pelo.' },
  { id: 'trompa', name: 'Trompa de elefante', shape: 'tubo', icon: 'trunk', params: { diameter: 1.6, length: 3.5, start: 'plano', end: 'abierto' }, description: 'Tubo con punta plana; se curva al coserla.' },
  { id: 'oreja-elefante', name: 'Oreja de elefante', shape: 'circulo', icon: 'circle', params: { pieza: true, diameter: 4.5 }, description: 'Círculo grande y plano; haz dos por oreja para que quede firme.' },
  { id: 'hocico-cerdo', name: 'Hocico de cerdito', shape: 'tubo', icon: 'tube', params: { diameter: 2.4, length: 1, start: 'plano', end: 'abierto' }, description: 'Cilindro cortito con la cara plana.' },
  { id: 'oreja-cerdo', name: 'Oreja de cerdito', shape: 'triangulo', icon: 'triangle', params: { pieza: true, base: 2, height: 1.8 }, description: 'Triangulito plano que se dobla en la punta.' },
  { id: 'cola-zorro', name: 'Cola de zorro', shape: 'gota', icon: 'drop', params: { width: 3, height: 6 }, description: 'Gota esponjosa; empieza en blanco para la punta.' },
  { id: 'cola-dino', name: 'Cola de dinosaurio', shape: 'cono', icon: 'cone', params: { diameter: 3, height: 5, tip: 'suave', end: 'abierto' }, description: 'Cono grueso que sirve de apoyo.' },
  { id: 'puas', name: 'Púas', shape: 'cono', icon: 'spikes', params: { diameter: 1.2, height: 1.2, tip: 'aguda', end: 'abierto' }, description: 'Conitos para la espalda de dinosaurios y dragones.' },
  { id: 'caparazon', name: 'Caparazón de tortuga', shape: 'cupula', icon: 'shell', params: { diameter: 10, depth: 4 }, description: 'Cúpula grande; se cose sobre un círculo de base.' },
  { id: 'ala-buho', name: 'Ala de búho', shape: 'hoja', icon: 'leaf', params: { pieza: true, length: 6, width: 2.7 }, description: 'Ala larga y plana para búhos y pájaros.' },
  { id: 'antenas', name: 'Antena', shape: 'tubo', icon: 'antennae', params: { diameter: 1, length: 2.5, start: 'redondeado', end: 'abierto' }, description: 'Tubito fino; mete un limpiapipas para que quede parada.' },
  { id: 'zapatito', name: 'Zapatito', shape: 'tubo', icon: 'shoe', params: { diameter: 2.8, length: 1.5, start: 'plano', end: 'abierto' }, description: 'Para tejer en otro color al inicio de las piernas.' },
  { id: 'gorrito', name: 'Gorrito', shape: 'cono', icon: 'hat', params: { diameter: 5, height: 4.5, tip: 'suave', end: 'abierto' }, description: 'Gorro de punta con pompón.' },
  { id: 'bufanda', name: 'Bufanda', shape: 'rectangulo', icon: 'scarf', params: { width: 20, height: 1.2 }, description: 'Tira larga y angosta; a rayas queda linda.' },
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
