import { describe, it, expect } from 'vitest'
import { SHAPES, PRESETS, generate, defaultParams } from '../shapes.js'
import { YARNS } from '../gauge.js'
import { distribute, shortText, sumConsumed, sumProduced } from '../notation.js'

const gauges = YARNS.map((y) => ({ yarn: y.id, stitches: y.stitches, rows: y.rows }))

describe('distribute', () => {
  it('consume los puntos de la vuelta anterior y produce los nuevos', () => {
    for (let from = 6; from <= 90; from += 3) {
      for (const d of [-6, -3, 0, 3, 6]) {
        const to = from + d
        if (to < 6 || 2 * (from - to) > from) continue
        for (const shift of [0, 0.5]) {
          const t = distribute(from, to, shift)
          expect(sumConsumed(t)).toBe(from)
          expect(sumProduced(t)).toBe(to)
        }
      }
    }
  })
  it('escribe vueltas clásicas', () => {
    expect(shortText(distribute(6, 12))).toBe('aum en cada punto (12)')
    expect(shortText(distribute(12, 18))).toBe('(1 pb, aum) x6 (18)')
    expect(shortText(distribute(36, 30))).toBe('(4 pb, dism) x6 (30)')
  })
})

describe('todas las figuras', () => {
  for (const shape of SHAPES) {
    for (const g of gauges) {
      it(`${shape.id} con ${g.yarn}`, () => {
        const { pattern, error } = generate(shape.id, defaultParams(shape), g)
        expect(error).toBeUndefined()
        for (const sec of pattern.sections) {
          let prev = null
          for (const row of sec.rows) {
            expect(row.text).toBeTruthy()
            expect(row.count).toBeGreaterThan(0)
            if (row.tokens && prev !== null && !/^[Ff]/.test(row.label) ) {
              expect(sumConsumed(row.tokens)).toBe(prev)
            }
            if (row.tokens && prev !== null && /^F/.test(row.label) && row.label !== 'F1') {
              expect(sumConsumed(row.tokens)).toBe(prev)
            }
            expect(row.tokens ? sumProduced(row.tokens) : row.count).toBe(row.count)
            prev = row.count
          }
        }
      })
    }
  }
  for (const p of PRESETS) {
    it(`pieza ${p.id}`, () => {
      const { error } = generate(p.shape, p.params, gauges[1])
      expect(error).toBeUndefined()
    })
  }
})

import { MODELS, VARIANTS, EXTRAS } from '../assembler.js'

describe('armador de amigurumi', () => {
  for (const modelo of Object.keys(MODELS)) {
    for (const size of [8, 15, 40]) {
      it(`${modelo} de ${size} cm`, () => {
        const { pattern, error } = generate('muneco', { modelo, size }, gauges[1])
        expect(error).toBeUndefined()
        const ids = pattern.sections.flatMap((s) => s.rows.map((r) => r.id))
        expect(new Set(ids).size).toBe(ids.length) // ids únicos para el contador
        for (const s of pattern.sections) {
          for (const id of s.chart?.rowIds || []) expect(ids).toContain(id)
        }
        expect(pattern.assembly.length).toBeGreaterThan(2)
      })
    }
  }
  it('se pueden quitar partes opcionales', () => {
    const { pattern } = generate('muneco', { modelo: 'oso', size: 15, con_orejas: false, con_cola: false }, gauges[1])
    const titles = pattern.sections.map((s) => s.title).join(' ')
    expect(titles).not.toMatch(/Orejas|Cola/)
  })
  const valid = (pattern) => {
    const ids = pattern.sections.flatMap((s) => s.rows.map((r) => r.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(pattern.figure.items.length).toBeGreaterThan(1)
    for (const it of pattern.figure.items) for (const v of Object.values(it.shape)) if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true)
  }
  for (const [slot, vs] of Object.entries(VARIANTS)) {
    for (const v of Object.keys(vs)) {
      for (const modelo of ['gato', 'tortuga', 'pulpo']) {
        it(`${modelo} con ${slot} ${v}`, () => {
          const { pattern, error } = generate('muneco', { modelo, size: 15, [`v_${slot}`]: v }, gauges[1])
          expect(error).toBeUndefined()
          valid(pattern)
          expect(pattern.sections.some((s) => s.part === slot)).toBe(true)
        })
      }
    }
  }
  it('cambiar una pieza aunque estuviera quitada la vuelve a poner', () => {
    const { pattern } = generate('muneco', { modelo: 'oso', size: 15, con_orejas: false, v_orejas: 'conejo' }, gauges[1])
    expect(pattern.sections.find((s) => s.part === 'orejas').title).toMatch(/Orejas/)
  })
  it('se pueden agregar todos los accesorios a la vez', () => {
    const all = Object.fromEntries(Object.keys(EXTRAS).map((id) => [`x_${id}`, true]))
    for (const modelo of Object.keys(MODELS)) {
      const { pattern, error } = generate('muneco', { modelo, size: 15, ...all }, gauges[1])
      expect(error).toBeUndefined()
      valid(pattern)
      const parts = pattern.sections.map((s) => s.part).filter(Boolean)
      expect(new Set(parts).size).toBe(parts.length)
      expect(parts).toContain('gorrito')
    }
  })
  it('los colores por pieza salen en materiales y en cada pieza', () => {
    const { pattern } = generate('muneco', { modelo: 'gato', size: 15, colores: { cabeza: 'rosado', cuerpo: 'rosado', orejas: 'negro' } }, gauges[1])
    const names = pattern.colors.map((c) => c.name)
    expect(names).toContain('rosado')
    expect(names).toContain('negro')
    expect(pattern.sections.find((s) => s.part === 'orejas').intro).toMatch(/^En negro\./)
    expect(pattern.figure.items.find((i) => i.part === 'orejas').fill).toBe('#222222')
  })
})

import { granny, JOINS } from '../granny.js'
describe('granny', () => {
  const g = gauges[1]
  for (const shape of ['cuadrado', 'triangulo', 'hexagono', 'circulo']) {
    for (const colors of ['uno', 'alterna', 'cada', 'centro']) {
      it(`${shape} en ${colors}`, () => {
        const p = granny({ shape, width: 14, colors, gauge: g })
        const N = { cuadrado: 4, triangulo: 3, hexagono: 6, circulo: 6 }[shape]
        const rows = p.sections[0].rows
        expect(rows.length).toBeGreaterThan(2)
        // La vuelta r tiene N·r grupos de 3 pa.
        rows.forEach((r, i) => expect(r.count).toBe(3 * N * (i + 1)))
        // El diagrama tiene los mismos grupos que dice el texto.
        p.chart.rounds.forEach((round, i) => {
          const pa = round.elements.filter((e) => e.k === 'grp').reduce((a, e) => a + e.n, 0)
          expect(pa).toBe(rows[i].count)
        })
        if (colors !== 'uno') expect(p.colors.length).toBeGreaterThan(1)
      })
    }
  }
  it('círculo en el cuadrado', () => {
    const p = granny({ shape: 'cuadrado', center: 'circulo', width: 15, gauge: g })
    const counts = p.sections[0].rows.map((r) => r.count)
    expect(counts.slice(0, 4)).toEqual([12, 24, 36, 48])
    // Desde la vuelta 4 es un granny normal: 4·r grupos.
    counts.slice(3).forEach((c, i) => expect(c).toBe(12 * (i + 4)))
  })
  it('manta de varios cuadros', () => {
    const one = granny({ shape: 'cuadrado', width: 10, gauge: g })
    const p = granny({ shape: 'cuadrado', width: 10, cols: 4, rows: 5, gauge: g })
    expect(p.sections[0].repeat).toBe(20)
    expect(p.assembly.length).toBeGreaterThan(2)
    expect(p.meters).toBeGreaterThan(one.meters * 15)
  })
  it('las figuras planas tienen la opción granny', () => {
    for (const [id, params] of [['circulo', { diameter: 10 }], ['cuadrado', { size: 10 }], ['triangulo', { base: 10 }], ['hexagono', { diameter: 10, sides: 6 }]]) {
      const r = generate(id, { ...params, estilo: 'granny' }, g)
      expect(r.error).toBeUndefined()
      expect(r.pattern.chart.type).toBe('granny')
    }
    expect(generate('hexagono', { diameter: 10, sides: 5, estilo: 'granny' }, g).error).toBeTruthy()
  })
})

import * as motif from '../motifs.js'

describe('puntos de los patrones publicados', () => {
  const g = gauges[1]
  it('círculo en pa: 12 en el anillo y +12 por vuelta', () => {
    const p = motif.solidCircle({ diameter: 12, gauge: g })
    p.sections[0].rows.forEach((r, i) => expect(r.count).toBe(12 * (i + 1)))
    expect(p.chart.rounds.length).toBe(p.sections[0].rows.length)
    p.chart.rounds.forEach((rd, i) => {
      const n = rd.elements.reduce((a, e) => a + e.n, 0)
      expect(n).toBe(12 * (i + 1))
    })
  })
  for (const [N, g1, a] of [[3, 3, 3], [4, 3, 2], [5, 2, 1], [6, 2, 1], [8, 2, 1]]) {
    it(`polígono de ${N} lados en pa`, () => {
      const p = motif.solidPolygon({ sides: N, apothem: 5, gauge: g })
      p.sections[0].rows.forEach((r, i) => expect(r.count).toBe(N * (g1 + 2 * a * i)))
      p.chart.rounds.forEach((rd, i) => {
        const n = rd.elements.filter((e) => e.k === 'grp').reduce((acc, e) => acc + e.n, 0)
        expect(n).toBe(N * (g1 + 2 * a * i))
      })
    })
  }
  it('corazón: la primera vuelta es 3 pad, 4 pa, pad, 4 pa, 3 pad', () => {
    const p = motif.heartMotif({ width: 3, gauge: g })
    expect(p.sections[0].rows[0].text).toMatch(/3 pad, 4 pa, 1 pad, 4 pa, 3 pad/)
    const big = motif.heartMotif({ width: 10, gauge: g })
    expect(big.sections[0].rows.length).toBeGreaterThan(1)
  })
  it('hoja: puntos de bajos a altos y simétricos', () => {
    const p = motif.chainLeaf({ length: 6, width: 3, gauge: g })
    const a = p.chart.sideA
    expect(a[0]).toBe('pb')
    expect(a).toContain('pad')
    expect(p.sections[0].rows[0].count).toBe(2 * a.length + 2)
  })
  for (const n of [4, 5, 6, 8]) {
    it(`flor y estrella de ${n}`, () => {
      const f = motif.loopFlower({ petals: n, diameter: 5, gauge: g })
      expect(f.sections[0].rows[f.sections[0].rows.length - 1].text).toMatch(/En cada arco: \(1 pb, 1 mpa/)
      const s = motif.chainStar({ points: n, diameter: 8, gauge: g })
      expect(s.chart.rounds[s.chart.rounds.length - 1].elements.filter((e) => e.k === 'spike').length).toBe(n)
    })
  }
  for (const center of ['estrella', 'flor', 'corazon']) {
    for (const points of [4, 5, 6, 8]) {
      for (const width of [8, 12, 25]) {
        it(`granny con ${center} (${points}) de ${width} cm`, () => {
          const { pattern, error } = generate('granny', { forma: 'cuadrado', centro: center, points, width, colores: 'centro' }, g)
          expect(error).toBeUndefined()
          const rows = pattern.sections[0].rows
          expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length)
          expect(pattern.chart.rounds.length).toBe(rows.length)
          const sq = rows.find((r) => /cuadra la figura/.test(r.text))
          expect(sq).toBeTruthy()
          expect(sq.text).not.toMatch(/pasa con 1 pd/)
          // La vuelta que cuadra tiene 4 esquinas y los mismos grupos en cada lado.
          const sqRound = pattern.chart.rounds[rows.indexOf(sq)]
          expect(sqRound.shape).toBe(4)
          expect(sqRound.elements.filter((e) => e.corner).length).toBe(4)
          expect(sqRound.elements.length % 4).toBe(0)
          expect(pattern.colors.length).toBe(2)
        })
      }
    }
  }
  it('las figuras pueden ir al centro de un granny desde su propia página', () => {
    for (const id of ['estrella', 'flor', 'corazon-plano']) {
      const { pattern, error } = generate(id, { estilo: 'granny' }, g)
      expect(error).toBeUndefined()
      expect(pattern.title).toMatch(/Granny square con/)
    }
  })
  it('las piezas de amigurumi siguen en punto bajo', () => {
    const { pattern } = generate('circulo', { diameter: 4, pieza: true }, g)
    expect(pattern.sections[0].rows[0].text).toMatch(/pb/)
    expect(pattern.sections[0].rows[0].tokens).toBeTruthy()
    const { pattern: suelto } = generate('circulo', { diameter: 4 }, g)
    expect(suelto.sections[0].rows[0].text).toMatch(/pa/)
  })
})

import * as motif2 from '../motifs2.js'
describe('bordes, uniones y figuras en pa', () => {
  const g = gauges[1]
  const grpSum = (rd) => rd.elements.filter((e) => e.k === 'grp').length
  it('medio círculo: 7, 14, 21… y diagrama de medio círculo', () => {
    const p = motif2.semicirclePa({ diameter: 14, gauge: g })
    p.sections[0].rows.forEach((r, i) => expect(r.count).toBe(7 * (i + 1)))
    expect(p.chart.rounds.every((rd) => rd.half)).toBe(true)
  })
  it('aro en pa: +12 por vuelta desde una cadeneta cerrada', () => {
    const p = motif2.ringPa({ diameter: 14, hole: 6, gauge: g })
    const c = p.sections[0].rows.map((r) => r.count).filter((n) => n % 12 === 0)
    expect(c.length).toBeGreaterThan(1)
    for (let i = 1; i < c.length; i++) expect(c[i] - c[i - 1]).toBe(12)
    expect(p.chart.hole).toBeTruthy()
  })
  it('luna, gota, arcoíris y nube generan sin error y con diagrama', () => {
    for (const [id, params] of [['luna', {}], ['gota-plana', {}], ['arcoiris', {}], ['semicirculo', {}], ['aro', {}], ['nube', {}]]) {
      const shape = SHAPES.find((s) => s.id === id)
      const r = generate(id, { ...defaultParams(shape), ...params }, g)
      expect(r.error).toBeUndefined()
      expect(r.pattern.chart).toBeTruthy()
    }
    const nube = generate('nube', defaultParams(SHAPES.find((s) => s.id === 'nube')), g).pattern
    expect(nube.chart.type).toBe('chainround')
  })
  for (const kind of ['pb', 'cangrejo', 'picot', 'concha', 'pina', 'garbanzo']) {
    it(`borde ${kind} en círculo y cuadrado`, () => {
      const c = generate('circulo', { diameter: 10, borde: kind }, g).pattern
      const plain = generate('circulo', { diameter: 10 }, g).pattern
      expect(c.sections[0].rows.length).toBe(plain.sections[0].rows.length + 1)
      expect(c.chart.rounds.length).toBe(c.chart.rowIds.length)
      expect(c.meters).toBeGreaterThan(plain.meters)
      const b = motif2.borderRound({ kind, count: 40, sides: 4, id: 'x', label: 'X' })
      // Cada lado lleva lo mismo: el diagrama se reparte en 4 partes iguales.
      expect(grpSum(b.round) % 4).toBe(0)
    })
  }
  it('manta de granny: uniones y borde final', () => {
    for (const union of Object.keys(JOINS)) {
      const p = granny({ shape: 'cuadrado', width: 10, cols: 3, rows: 2, join: union, border: 'concha', gauge: g })
      const text = JSON.stringify(p)
      expect(text.length).toBeGreaterThan(100)
      expect(p.meters).toBeGreaterThan(0)
    }
    const r = generate('granny', { ...defaultParams(SHAPES.find((s) => s.id === 'granny')), cols: 3, rows: 2, union: 'marcha', borde: 'pina' }, g)
    expect(r.error).toBeUndefined()
  })
})
