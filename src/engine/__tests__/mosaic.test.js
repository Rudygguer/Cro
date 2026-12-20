import { describe, it, expect } from 'vitest'
import {
  MOSAIC_EXAMPLES, exampleArt, checkMosaic, fixMosaic, stitchesOf, mosaicPattern, mosaicExample,
  compressList, bodyText, tileCells, resizeMosaic, imageToMosaic, yarnOfRow, lookOf,
} from '../mosaic.js'
import { decodeCells, encodeCells } from '../pixel.js'
import { generate } from '../shapes.js'

const G = { yarn: 'mediano', stitches: 24, rows: 26 }
const fromArt = (art) => ({ w: art[0].length, h: art.length, cells: art.join('').split('').map((c) => (c === '#' ? 1 : 0)) })

describe('reglas del mosaico', () => {
  it('todos los ejemplos se pueden tejer sin arreglos', () => {
    for (const ex of Object.values(MOSAIC_EXAMPLES)) {
      const { w, h, cells } = fromArt(exampleArt(ex))
      expect(checkMosaic(cells, w, h).ok).toBe(true)
    }
  })
  it('la fila 1 no puede tener cuadritos del otro color', () => {
    const { w, h, cells } = fromArt(['...', '...', '.#.'])
    const c = checkMosaic(cells, w, h)
    expect(c.ok).toBe(false)
    expect(c.bottom).toBe(1)
  })
  it('la última fila tampoco', () => {
    const { w, h, cells } = fromArt(['.#.', '...', '...'])
    expect(checkMosaic(cells, w, h).top).toBe(1)
  })
  it('no se pueden apilar dos cuadritos distintos', () => {
    // fila 2 (B) con un A, y fila 3 (A) con un B encima
    const { w, h, cells } = fromArt(['...', '.#.', '###', '#.#', '...'].map((r) => r))
    const c = checkMosaic(cells, w, h)
    expect(c.stacked).toBeGreaterThan(0)
    const f = fixMosaic(cells, w, h)
    expect(checkMosaic(f.cells, w, h).ok).toBe(true)
    expect(f.changed).toBeGreaterThan(0)
  })
  it('arreglar siempre deja un dibujo válido', () => {
    let seed = 7
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
    for (let t = 0; t < 50; t++) {
      const w = 3 + Math.floor(rnd() * 20)
      const h = 3 + Math.floor(rnd() * 20)
      const cells = Array.from({ length: w * h }, () => (rnd() < 0.5 ? 1 : 0))
      expect(checkMosaic(fixMosaic(cells, w, h).cells, w, h).ok).toBe(true)
    }
  })
  it('la X va en la fila de arriba del cuadrito distinto', () => {
    // 5 filas; fila 2 (desde abajo, índice 1, color B) tiene un A en el medio → X en la fila 3
    const { w, h, cells } = fromArt(['...', '###', '...', '#.#', '...'])
    const xs = stitchesOf(cells, w, h)
    // fila 3 desde abajo = y 2
    expect(Array.from(xs)).toEqual([0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0])
  })
})

describe('texto', () => {
  it('encuentra repeticiones', () => {
    const parts = compressList(['a', 'b', 'a', 'b', 'a', 'b', 'c'])
    expect(parts[0]).toEqual({ unit: ['a', 'b'], times: 3 })
  })
  it('agrupa puntos y X', () => {
    expect(bodyText(['pbt', 'pbt', 'X', 'pbt', 'pbt', 'X', 'pbt', 'pbt', 'X'])).toBe('[2 pbt, X] ×3')
    expect(bodyText(['pbt', 'X', 'X'])).toBe('1 pbt, 2 X')
  })
})

describe('patrón', () => {
  it('genera una fila por cada fila del dibujo, con borde', () => {
    const p = mosaicPattern({ ...mosaicExample('greca'), edge: 1, gauge: G })
    const ex = mosaicExample('greca')
    expect(p.sections[0].rows).toHaveLength(ex.h)
    expect(p.chart.w).toBe(ex.w + 2)
    expect(p.sections[0].rows.every((r) => r.count === ex.w + 2)).toBe(true)
    expect(p.ends).toBe(2 * ex.h)
    expect(p.colors).toHaveLength(2)
  })
  it('las filas se turnan de color', () => {
    const p = mosaicPattern({ ...mosaicExample('practica'), gauge: G })
    expect(p.sections[0].rows[0].text).toMatch(/^blanco/)
    expect(p.sections[0].rows[1].text).toMatch(/^azul/)
  })
  it('cuenta las X de cada fila igual que el gráfico', () => {
    const p = mosaicPattern({ ...mosaicExample('rombos'), edge: 0, gauge: G })
    const { w, h, xs } = p.chart
    p.sections[0].rows.forEach((row, r) => {
      const y = h - 1 - r
      let n = 0
      for (let x = 0; x < w; x++) n += xs[y * w + x]
      const m = row.long.match(/tiene (\d+) X/)
      expect(m ? Number(m[1]) : 0).toBe(n)
    })
  })
  it('zurdos: las filas van al revés', () => {
    const p = mosaicPattern({ ...mosaicExample('practica'), left: true, gauge: G })
    expect(p.sections[0].rows[2].text).toContain('→')
  })
  it('arregla solo un dibujo imposible y lo avisa', () => {
    const { w, h, cells } = fromArt(['.#.', '...', '.#.'])
    const p = mosaicPattern({ w, h, cells: encodeCells(cells), colors: ['blanco', 'negro'], gauge: G })
    expect(p.fixed).toBe(2)
    expect(p.notes[0]).toMatch(/arreglaron 2/)
  })
  it('franjas: cambia el par de colores desde una fila', () => {
    const ex = mosaicExample('practica')
    const bands = [{ from: 5, colors: ['amarillo', 'rojo'] }]
    expect(yarnOfRow(3, ex.colors, bands)).toBe('azul')
    expect(yarnOfRow(4, ex.colors, bands)).toBe('amarillo')
    expect(yarnOfRow(5, ex.colors, bands)).toBe('rojo')
    // un cuadrito tapado se ve del color de la fila de arriba
    expect(lookOf(3, 0, 10, ex.colors, bands)).toBe('amarillo')
    const p = mosaicPattern({ ...ex, bands, gauge: G })
    expect(p.colors.map((c) => c.id).sort()).toEqual(['amarillo', 'azul', 'blanco', 'rojo'])
  })
  it('borde: suma hilo al color A', () => {
    const a = mosaicPattern({ ...mosaicExample('greca'), finish: 'flecos', gauge: G })
    const b = mosaicPattern({ ...mosaicExample('greca'), finish: 'borde', gauge: G })
    expect(b.sections[0].outro).toMatch(/borde|vueltas de pb/)
    expect(a.sections[0].outro).toMatch(/flecos/)
  })
  it('se puede generar desde shapes como cualquier patrón', () => {
    const r = generate('mosaico', { ...mosaicExample('zigzag'), name: 'Z' }, G)
    expect(r.error).toBeUndefined()
    expect(r.pattern.chart.type).toBe('mosaic')
  })
  it('rechaza tamaños fuera de rango', () => {
    expect(() => mosaicPattern({ w: 1, h: 3, cells: '', colors: ['blanco', 'negro'], gauge: G })).toThrow()
  })
})

describe('herramientas', () => {
  it('repetir un motivo', () => {
    const t = tileCells([1, 0, 0, 1], 2, 2, 2, 2)
    expect(t.w).toBe(4)
    expect(t.cells).toEqual([1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1])
  })
  it('agrandar agrega franjas lisas arriba y mantiene la fila 1', () => {
    const ex = mosaicExample('practica')
    const cells = decodeCells(ex.cells, ex.w * ex.h)
    const out = resizeMosaic(cells, ex.w, ex.h, ex.w, ex.h + 2)
    expect(out.slice(-ex.w)).toEqual(cells.slice(-ex.w))
    expect(checkMosaic(out, ex.w, ex.h + 2).ok).toBe(true)
  })
  it('una imagen se convierte en un mosaico válido', () => {
    const w = 10
    const h = 9
    const data = new Uint8ClampedArray(w * h * 4)
    for (let i = 0; i < w * h; i++) {
      const v = (i * 37) % 255
      data.set([v, v, v, 255], 4 * i)
    }
    const r = imageToMosaic(data, w, h, 128)
    expect(checkMosaic(r.cells, w, h).ok).toBe(true)
  })
})
