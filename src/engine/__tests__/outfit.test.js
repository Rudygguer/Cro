import { describe, it, expect } from 'vitest'
import { rateOutfit, suggest, personalPalette, personalContrast, personalFit, colorInfo, beltFor, DEFAULT_OUTFIT, DEFAULT_PROFILE } from '../outfit.js'

const kinds = (r) => r.notes.map((n) => n.kind)

describe('calificación', () => {
  it('un clásico combina bien', () => {
    const r = rateOutfit({ ...DEFAULT_OUTFIT, top: 'blanco', bottom: 'azul-marino', shoes: 'cafe', belt: 'cafe' }, DEFAULT_PROFILE, 'trabajo')
    expect(r.verdict).toBe('bien')
  })
  it('demasiados colores llamativos es mala idea', () => {
    const r = rateOutfit({ ...DEFAULT_OUTFIT, top: 'rojo', bottom: 'verde-bosque', outer: 'mostaza', scarf: 'azul-rey' }, DEFAULT_PROFILE, 'casual')
    expect(kinds(r)).toContain('bad')
    expect(r.verdict).not.toBe('bien')
  })
  it('zapatos negros con cinturón café se marca', () => {
    const r = rateOutfit({ ...DEFAULT_OUTFIT, shoes: 'negro', belt: 'cafe' })
    expect(r.notes.some((n) => n.kind === 'bad' && /cinturón/.test(n.text))).toBe(true)
  })
  it('formal: camiseta y tenis no van', () => {
    const r = rateOutfit({ ...DEFAULT_OUTFIT, topType: 'camiseta', shoes: 'blanco', belt: null }, DEFAULT_PROFILE, 'formal')
    expect(r.notes.filter((n) => n.kind === 'bad').length).toBeGreaterThanOrEqual(2)
    expect(r.verdict).toBe('mal')
  })
  it('acepta tonos personalizados', () => {
    const r = rateOutfit({ ...DEFAULT_OUTFIT, top: '#ff00aa' })
    expect(r.score).toBeGreaterThanOrEqual(0)
    expect(colorInfo('#ff00aa').custom).toBe(true)
  })
})

describe('persona', () => {
  it('contraste alto con piel muy clara y pelo negro; bajo si es calvo sin barba', () => {
    expect(personalContrast({ ...DEFAULT_PROFILE, skin: 'muy-claro', hair: 'negro' })).toBe('alto')
    expect(personalContrast({ ...DEFAULT_PROFILE, bald: true, beard: 'ninguna' })).toBe('bajo')
  })
  it('el subtono cambia qué colores favorecen', () => {
    const warm = personalFit('mostaza', { ...DEFAULT_PROFILE, undertone: 'calido' }).score
    const cool = personalFit('mostaza', { ...DEFAULT_PROFILE, undertone: 'frio' }).score
    expect(warm).toBeGreaterThan(cool)
  })
  it('"No sé" no penaliza por subtono', () => {
    const f = personalFit('azul-rey', { ...DEFAULT_PROFILE, undertone: 'nose' })
    expect(f.why.join(' ')).not.toMatch(/subtono/)
  })
  it('la paleta personal da favoritos y colores a evitar', () => {
    const p = personalPalette({ ...DEFAULT_PROFILE, skin: 'claro', undertone: 'frio', hair: 'negro' })
    expect(p.best.length).toBeGreaterThan(0)
    expect(p.best.every((c) => c.score > 0)).toBe(true)
  })
})

describe('sugerencias', () => {
  it('respeta la prenda fija y da 5 opciones distintas', () => {
    const s = suggest('bottom', 'beige', DEFAULT_PROFILE, 'trabajo')
    expect(s).toHaveLength(5)
    expect(s.every((x) => x.outfit.bottom === 'beige')).toBe(true)
    expect(new Set(s.map((x) => x.outfit.top)).size).toBe(5)
    expect(s[0].score).toBeGreaterThanOrEqual(80)
  })
  it('el cinturón sigue a los zapatos', () => {
    expect(beltFor('cafe')).toBe('cafe')
    expect(beltFor('blanco')).toBe('camel')
  })
})
