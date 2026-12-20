import { describe, it, expect } from 'vitest'
import { FIGURES, searchFigures, figureDraft, textDraft, buildPrompt, parseAIResponse, normalize } from '../figures.js'
import { YARN_COLORS } from '../pixel.js'
import { generate } from '../shapes.js'

const G = { yarn: 'mediano', stitches: 24, rows: 26 }

describe('biblioteca de figuras', () => {
  it('cada figura está bien armada', () => {
    const ids = new Set()
    for (const f of FIGURES) {
      expect(ids.has(f.id)).toBe(false)
      ids.add(f.id)
      const w = f.art[0].length
      expect(f.art.every((r) => r.length === w)).toBe(true)
      for (const c of f.colors) expect(YARN_COLORS.some((y) => y.id === c)).toBe(true)
      const used = new Set(f.art.join('').replace(/\./g, ''))
      for (const ch of used) expect(Number(ch)).toBeLessThan(f.colors.length)
    }
    expect(FIGURES.length).toBeGreaterThanOrEqual(30)
  })
  it('cada figura se puede tejer como pixel art', () => {
    for (const f of FIGURES) {
      const d = figureDraft(f)
      const r = generate('grafico', { ...d, cells: d.cells.join(''), technique: 'tapestry' }, G)
      expect(r.error).toBeUndefined()
    }
  })
  it('agrandar multiplica el tamaño', () => {
    const f = FIGURES[0]
    const d = figureDraft(f, 2)
    expect(d.w).toBe(f.art[0].length * 2)
    expect(d.h).toBe(f.art.length * 2)
  })
})

describe('búsqueda', () => {
  it('quita tildes', () => {
    expect(normalize('Corazón Ñandú')).toBe('corazon ñandu')
  })
  it('encuentra por nombre, plural, diminutivo y frases', () => {
    const first = (q) => searchFigures(q)[0]?.id
    const any = FIGURES.find((f) => f.words?.length)
    expect(first(any.name)).toBe(any.id)
    expect(first(`${any.words[0]}s`)).toBe(any.id)
    expect(first(`un ${any.words[0]} bonito`)).toBe(any.id)
  })
  it('no encuentra cosas que no existen', () => {
    expect(searchFigures('xyzzyqw')).toEqual([])
    expect(searchFigures('   ')).toEqual([])
  })
})

describe('texto en cuadritos', () => {
  it('arma letras de 7 de alto con margen', () => {
    const d = textDraft('HI')
    expect(d.h).toBe(9)
    expect(d.w).toBe(5 + 1 + 3 + 2)
    expect(d.colors).toEqual(['blanco', 'negro'])
    expect(d.cells.filter(Boolean).length).toBeGreaterThan(10)
  })
  it('varios renglones y tildes', () => {
    const d = textDraft('Ana\nJosé', { scale: 2 })
    expect(d.h).toBe((7 * 2 + 2 + 2) * 2)
  })
  it('sin texto da error', () => {
    expect(() => textDraft('  ')).toThrow()
  })
})

describe('IA', () => {
  it('el prompt lleva la descripción y el tamaño', () => {
    const p = buildPrompt({ description: 'un gato en la luna', w: 16, h: 12, maxColors: 4 })
    expect(p).toContain('un gato en la luna')
    expect(p).toContain('16 columnas')
    expect(p).toContain('12 filas')
    expect(p).toContain('DIBUJO')
  })
  it('lee una respuesta con el formato pedido', () => {
    const r = parseAIResponse('Aquí está:\n```\nCOLORES\n0 = blanco #FFFFFF\n1 = negro #222222\n2 = rosado claro #FFB6C1\nDIBUJO\n00000\n01210\n01110\n00000\n```\n¡Listo!')
    expect(r.w).toBe(5)
    expect(r.h).toBe(4)
    expect(r.colors[0]).toBe('blanco')
    expect(r.colors[1]).toBe('negro')
    expect(r.colors[2]).toBe('#ffb6c1')
    expect(r.cells.slice(5, 10)).toEqual([0, 1, 2, 1, 0])
  })
  it('acepta números separados por espacios y filas disparejas', () => {
    const r = parseAIResponse('0 = blanco\n1 = rojo\n0 0 0 0\n0 1 1 0\n0 1 1\n0 0 0 0')
    expect(r.w).toBe(4)
    expect(r.h).toBe(4)
    expect(r.colors).toEqual(['blanco', 'rojo'])
    expect(r.warnings.length).toBeGreaterThan(0)
  })
  it('sin leyenda inventa colores y avisa', () => {
    const r = parseAIResponse('000\n010\n000')
    expect(r.colors).toHaveLength(2)
    expect(r.warnings.length).toBe(2)
  })
  it('sin dibujo da un error claro', () => {
    expect(() => parseAIResponse('Lo siento, no puedo hacer eso.')).toThrow(/no encontré/)
  })
})
