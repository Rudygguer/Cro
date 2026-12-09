import { describe, it, expect } from 'vitest'
import { pixelPattern, quantize, encodeCells, decodeCells, exampleDraft, EXAMPLES } from '../pixel.js'

const gauge = { yarn: 'mediano', stitches: 24, rows: 26 }

describe('pixel art', () => {
  it('guarda y lee las celdas', () => {
    const a = [0, 1, 2, 11, 35, 0]
    expect(decodeCells(encodeCells(a), 6)).toEqual(a)
  })
  for (const id of Object.keys(EXAMPLES)) {
    for (const technique of ['tapestry', 'c2c']) {
      it(`${id} en ${technique}`, () => {
        const d = exampleDraft(id)
        const p = pixelPattern({ ...d, technique, gauge })
        const rows = p.sections[0].rows
        const total = rows.reduce((a, r) => a + r.count, 0)
        expect(total).toBe(d.w * d.h)
        expect(rows.length).toBe(technique === 'c2c' ? d.w + d.h - 1 : d.h)
        // Cada cuadrito aparece en exactamente una fila o diagonal.
        const seen = new Set(p.chart.rowCells.flat().map(([x, y]) => `${x},${y}`))
        expect(seen.size).toBe(d.w * d.h)
        // Los números de cada fila suman lo que dice la fila.
        for (const r of rows) {
          const m = r.text.match(/\((\d+)\)$/)
          expect(Number(m[1])).toBe(r.count)
        }
        expect(p.colors.reduce((a, c) => a + c.cells, 0)).toBe(d.w * d.h)
      })
    }
  }
  it('la fila 1 de tapestry se lee de derecha a izquierda', () => {
    const p = pixelPattern({ w: 3, h: 2, cells: encodeCells([0, 0, 0, 1, 0, 0]), colors: ['blanco', 'azul'], gauge })
    expect(p.sections[0].rows[0].text).toContain('2 blanco, 1 azul')
  })
  it('reduce una imagen a pocos colores con fondo blanco', () => {
    const w = 4
    const h = 1
    const px = [255, 255, 255, 255, 200, 10, 10, 255, 20, 60, 140, 255, 0, 0, 0, 0]
    const { cells, colors } = quantize(px, w, h, 3, true)
    expect(colors[0]).toBe('blanco')
    expect(colors.length).toBe(3)
    expect(decodeCells(cells, 4)[3]).toBe(0) // transparente → blanco
  })
})
