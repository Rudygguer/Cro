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

import { granny } from '../granny.js'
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
