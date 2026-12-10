import { describe, it, expect } from 'vitest'
import { colorName, pixelPattern, quantize, encodeCells, decodeCells, exampleDraft, EXAMPLES, rowCellsOf, rowOfCell, colorById } from '../pixel.js'
import { imagePalette, indexPixels, detectGrid, toCells } from '../imageColors.js'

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
        const all = p.chart.rowIds.flatMap((_, i) => rowCellsOf(p.chart, i).map(([x, y]) => {
          expect(rowOfCell(p.chart, x, y)).toBe(i)
          return `${x},${y}`
        }))
        expect(new Set(all).size).toBe(d.w * d.h)
        expect(all.length).toBe(d.w * d.h)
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
  it('guarda dibujos grandes en poco espacio', () => {
    const a = Array.from({ length: 1000 * 800 }, (_, i) => (Math.floor(i / 3000) % 2))
    const s = encodeCells(a)
    expect(s.length).toBeLessThan(5000)
    expect(decodeCells(s, a.length)).toEqual(a)
  })
  it('acepta colores propios en #hex', () => {
    const c = colorById('#1a2b3c')
    expect(c.hex).toBe('#1a2b3c')
    expect(c.name).toBeTruthy()
  })
})

/** Imagen RGBA de prueba a partir de una función (x, y) → [r, g, b]. */
function image(w, h, f) {
  const data = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [r, g, b] = f(x, y)
    const i = 4 * (y * w + x)
    data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255
  }
  return data
}

describe('colores de la imagen', () => {
  // QR de juguete: cuadritos de 7 px, con un borde suavizado (gris) entre ellos.
  const S = 7
  const N = 21
  const W = S * N + 10
  const on = (i, j) => (i * 7 + j * 13 + i * j) % 3 === 0
  const qr = image(W, W, (x, y) => {
    const i = Math.floor((x - 5) / S)
    const j = Math.floor((y - 5) / S)
    if (i < 0 || j < 0 || i >= N || j >= N) return [255, 255, 255]
    if ((x - 5) % S === 0 && i > 0 && on(i, j) !== on(i - 1, j)) return [128, 128, 128]
    return on(i, j) ? [0, 0, 0] : [255, 255, 255]
  })

  it('un QR da solo blanco y negro (sin colores de borde)', () => {
    const { colors } = imagePalette(qr, W * W, null, 16, W)
    expect(colors.length).toBe(2)
    expect(colors).toContain('#ffffff')
    expect(colors).toContain('#000000')
  })
  it('reconoce la cuadrícula de un dibujo que ya es pixel art', () => {
    const { colors } = imagePalette(qr, W * W, null, 16, W)
    const idx = indexPixels(qr, W * W, colors)
    const g = detectGrid(idx, W, W)
    expect(g).not.toBeNull()
    expect(g.size).toBeCloseTo(S, 0)
    const cells = toCells(idx, W, W, g.nx, g.ny, colors.length, g)
    const black = colors.indexOf('#000000')
    // Cada cuadrito del QR sale con su color exacto.
    const off = Math.round((5 - g.ox) / g.size)
    let wrong = 0
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if ((cells[(j + off) * g.nx + i + off] === black) !== on(i, j)) wrong++
    }
    expect(wrong).toBe(0)
  })
  it('una foto suave no parece cuadrícula', () => {
    const w = 120
    const img = image(w, w, (x, y) => [x * 2, y * 2, 128])
    const { colors } = imagePalette(img, w * w)
    const idx = indexPixels(img, w * w, colors)
    expect(detectGrid(idx, w, w)).toBeNull()
  })
  it('al achicar, cada cuadrito toma el color que más se repite', () => {
    // 4×1 → 1×1: tres negros y un rojo → negro (no una mezcla).
    const idx = Uint8Array.from([0, 0, 1, 0])
    expect(toCells(idx, 4, 1, 1, 1, 2)).toEqual([0])
  })
  it('se puede pedir una cantidad de colores', () => {
    const w = 90
    const img = image(w, 1, (x) => (x < 30 ? [255, 0, 0] : x < 60 ? [0, 255, 0] : [0, 0, 255]))
    expect(imagePalette(img, w, 2).colors.length).toBe(2)
    expect(imagePalette(img, w).colors.length).toBe(3)
  })
  it('respeta los colores chicos y los contornos (el rojo no se vuelve vinotinto)', () => {
    const W = 300
    const img = image(W, W, (x, y) => {
      const r = Math.hypot(x - 150, y - 150)
      if (Math.hypot(x - 110, y - 150) < 9 || Math.hypot(x - 190, y - 150) < 9) return [225, 40, 40]
      if (Math.hypot(x - 150, y - 120) < 4) return [0, 0, 0]
      if (r < 100) return [248, 208, 40]
      if (r < 102) return [90, 30, 20]
      return [255, 255, 255]
    })
    const { colors } = imagePalette(img, W * W, null, 16, W)
    expect(colors).toEqual(expect.arrayContaining(['#ffffff', '#f8d028', '#5a1e14', '#e12828', '#000000']))
    expect(colors.length).toBe(5)
  })
  it('un borde suavizado ancho no crea colores nuevos', () => {
    // Rayas negras y blancas con una transición de 3 píxeles en gris.
    const W = 200
    const img = image(W, W, (x) => {
      const m = (x + 10) % 40
      const v = m < 17 ? 0 : m < 20 ? (m - 16) * 64 : m < 37 ? 255 : 255 - (m - 36) * 64
      return [v, v, v]
    })
    expect(imagePalette(img, W * W, null, 16, W).colors.length).toBe(2)
  })
  it('nombra los colores como se ven', () => {
    const cases = { '#ffffff': 'blanco', '#fffffe': 'blanco', '#fdfdf8': 'blanco', '#121212': 'negro', '#000000': 'negro', '#e8302e': 'rojo', '#542d13': 'café oscuro', '#f7d02b': 'amarillo',
      '#da822b': 'naranja', '#7b1e3c': 'vinotinto', '#81d4fa': 'celeste', '#1f4e89': 'azul', '#43a047': 'verde', '#9e9e9e': 'gris',
      '#f48fb1': 'rosado', '#6a3d9a': 'morado', '#6d4c41': 'café', '#1b5e20': 'verde oscuro', '#d81b60': 'fucsia' }
    for (const [hex, name] of Object.entries(cases)) expect([hex, colorName(hex)]).toEqual([hex, name])
  })
})
