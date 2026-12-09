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
