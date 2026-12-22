// Ropa: combina colores de ropa de hombre y dice qué tan bien quedan, según reglas clásicas
// de color y según la persona (tono de piel, subtono, pelo y barba).

// ---------- Colores ----------

/** Colores típicos de ropa. neutro = combina con casi todo. temp = cálido, frío o neutro. */
export const CLOTHES = [
  { id: 'blanco', name: 'blanco', hex: '#f6f6f3', neutro: true, temp: 'neutro' },
  { id: 'crema', name: 'crema', hex: '#ece3cf', neutro: true, temp: 'calido' },
  { id: 'beige', name: 'beige', hex: '#d6c09c', neutro: true, temp: 'calido' },
  { id: 'arena', name: 'caqui', hex: '#b5a077', neutro: true, temp: 'calido' },
  { id: 'camel', name: 'camel', hex: '#b07d48', neutro: true, temp: 'calido' },
  { id: 'cafe', name: 'café', hex: '#6b4a33', neutro: true, temp: 'calido' },
  { id: 'cafe-oscuro', name: 'café oscuro', hex: '#3e2a1e', neutro: true, temp: 'calido' },
  { id: 'verde-oliva', name: 'verde oliva', hex: '#5f6136', neutro: true, temp: 'calido' },
  { id: 'gris-claro', name: 'gris claro', hex: '#c8cacd', neutro: true, temp: 'frio' },
  { id: 'gris', name: 'gris', hex: '#878a90', neutro: true, temp: 'frio' },
  { id: 'gris-oscuro', name: 'gris oscuro', hex: '#45484d', neutro: true, temp: 'frio' },
  { id: 'negro', name: 'negro', hex: '#1b1b1d', neutro: true, temp: 'frio' },
  { id: 'azul-marino', name: 'azul marino', hex: '#1f2a44', neutro: true, temp: 'frio' },
  { id: 'jean', name: 'azul jean', hex: '#3f5c84', neutro: true, temp: 'frio' },
  { id: 'celeste', name: 'celeste', hex: '#9dc3e4', temp: 'frio' },
  { id: 'azul-rey', name: 'azul rey', hex: '#2c55c9', temp: 'frio' },
  { id: 'turquesa', name: 'turquesa', hex: '#2a9086', temp: 'frio' },
  { id: 'verde-bosque', name: 'verde bosque', hex: '#2d5a3c', temp: 'frio' },
  { id: 'verde-menta', name: 'verde menta', hex: '#a9d3b9', temp: 'frio' },
  { id: 'lila', name: 'lila', hex: '#b5a2d4', temp: 'frio' },
  { id: 'morado', name: 'morado', hex: '#55356f', temp: 'frio' },
  { id: 'rosado-palo', name: 'rosado palo', hex: '#e6b8c0', temp: 'frio' },
  { id: 'vinotinto', name: 'vinotinto', hex: '#6c1f2e', temp: 'neutro' },
  { id: 'rojo', name: 'rojo', hex: '#bf3a2f', temp: 'calido' },
  { id: 'terracota', name: 'terracota', hex: '#b2563b', temp: 'calido' },
  { id: 'naranja', name: 'naranja quemado', hex: '#c7672e', temp: 'calido' },
  { id: 'mostaza', name: 'mostaza', hex: '#c69e2a', temp: 'calido' },
  { id: 'amarillo', name: 'amarillo', hex: '#e7c66a', temp: 'calido' },
]

export const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** Tono (0-360), saturación y luminosidad (0-1). */
export function hsl(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: h * 60, s, l }
}

/** Datos de un color: uno de la lista o un tono cualquiera ('#rrggbb'). */
export function colorInfo(id) {
  const c = CLOTHES.find((x) => x.id === id)
  if (c) return { ...c, ...hsl(c.hex) }
  const hex = /^#[0-9a-f]{6}$/i.test(id || '') ? id.toLowerCase() : '#888888'
  const t = hsl(hex)
  const neutro = t.s < 0.18 || t.l < 0.14 || t.l > 0.92
  const temp = t.s < 0.12 ? 'neutro' : t.h < 75 || t.h >= 330 ? 'calido' : t.h >= 150 && t.h < 300 ? 'frio' : 'neutro'
  return { id: hex, name: 'tono elegido', hex, neutro, temp, custom: true, ...t }
}
const hueDiff = (a, b) => {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

// ---------- Prendas y ocasiones ----------

export const GARMENTS = {
  top: { name: 'Camisa', optional: false, area: 0.3 },
  bottom: { name: 'Pantalón', optional: false, area: 0.35 },
  outer: { name: 'Chaqueta o suéter', optional: true, area: 0.35 },
  shoes: { name: 'Zapatos', optional: false, area: 0.07 },
  belt: { name: 'Cinturón', optional: true, area: 0.02 },
  hat: { name: 'Gorro', optional: true, area: 0.04 },
  scarf: { name: 'Bufanda', optional: true, area: 0.06 },
}
export const GARMENT_ORDER = ['top', 'outer', 'bottom', 'shoes', 'belt', 'hat', 'scarf']

const LEATHER = ['negro', 'cafe-oscuro', 'cafe', 'camel']
/** Colores que se ofrecen para cada prenda (además del selector de cualquier tono). */
export const OPTIONS = {
  top: CLOTHES.map((c) => c.id).filter((id) => id !== 'cafe-oscuro'),
  outer: ['azul-marino', 'gris-oscuro', 'gris', 'negro', 'beige', 'camel', 'cafe', 'verde-oliva', 'verde-bosque', 'vinotinto', 'jean', 'crema', 'mostaza', 'terracota', 'azul-rey', 'gris-claro'],
  bottom: ['jean', 'azul-marino', 'negro', 'gris-oscuro', 'gris', 'gris-claro', 'beige', 'arena', 'camel', 'cafe', 'verde-oliva', 'blanco', 'crema', 'vinotinto', 'verde-bosque', 'terracota'],
  shoes: ['negro', 'cafe-oscuro', 'cafe', 'camel', 'blanco', 'gris', 'azul-marino', 'beige'],
  belt: LEATHER,
  hat: ['negro', 'gris-oscuro', 'gris', 'azul-marino', 'beige', 'camel', 'verde-oliva', 'vinotinto', 'mostaza', 'crema'],
  scarf: ['gris', 'gris-oscuro', 'azul-marino', 'camel', 'vinotinto', 'verde-bosque', 'mostaza', 'beige', 'negro', 'terracota', 'crema'],
}

export const OCCASIONS = {
  casual: { name: 'Casual', text: 'Para el día a día: se vale más color y tenis.' },
  trabajo: { name: 'Trabajo', text: 'Oficina o reuniones: colores sobrios y bien combinados.' },
  fiesta: { name: 'Fiesta', text: 'Salida o celebración: un toque de color o un contraste elegante.' },
  formal: { name: 'Formal', text: 'Matrimonio, grado o evento elegante: oscuros, neutros y zapatos de cuero.' },
}

// ---------- Perfil de la persona ----------

export const SKIN_TONES = [
  { id: 'muy-claro', name: 'Muy claro', hex: '#f3d9c8' },
  { id: 'claro', name: 'Claro', hex: '#e6bc9c' },
  { id: 'medio', name: 'Medio / trigueño', hex: '#c69470' },
  { id: 'moreno', name: 'Moreno', hex: '#956446' },
  { id: 'oscuro', name: 'Oscuro', hex: '#5b3a27' },
]
export const HAIR_COLORS = [
  { id: 'negro', name: 'Negro', hex: '#1e1916' },
  { id: 'castano-oscuro', name: 'Castaño oscuro', hex: '#3a291f' },
  { id: 'castano-claro', name: 'Castaño claro', hex: '#7a593c' },
  { id: 'rubio', name: 'Rubio', hex: '#d3b06a' },
  { id: 'pelirrojo', name: 'Pelirrojo', hex: '#a2502b' },
  { id: 'canoso', name: 'Canoso / gris', hex: '#b9b7b3' },
]
export const UNDERTONES = {
  calido: { name: 'Cálido', text: 'Piel tirando a dorado o durazno. Venas verdosas, te queda mejor lo dorado.' },
  frio: { name: 'Frío', text: 'Piel tirando a rosado. Venas azules o moradas, te queda mejor lo plateado.' },
  neutro: { name: 'Neutro', text: 'Una mezcla: no se nota si las venas son verdes o azules.' },
  nose: { name: 'No sé', text: 'La página calcula solo con tu piel y tu pelo.' },
}
export const BEARDS = { ninguna: 'Sin barba', corta: 'Barba corta', completa: 'Barba completa' }

export const DEFAULT_PROFILE = { skin: 'medio', undertone: 'nose', hair: 'castano-oscuro', bald: false, beard: 'ninguna', beardColor: 'castano-oscuro' }
export const DEFAULT_OUTFIT = { top: 'celeste', bottom: 'beige', outer: null, shoes: 'cafe', belt: 'cafe', hat: null, scarf: null, topType: 'camisa', outerType: 'chaqueta' }

const skinOf = (p) => SKIN_TONES.find((s) => s.id === p.skin) || SKIN_TONES[2]
const hairOf = (p) => HAIR_COLORS.find((h) => h.id === p.hair) || HAIR_COLORS[1]
const beardOf = (p) => HAIR_COLORS.find((h) => h.id === p.beardColor) || hairOf(p)

/** Colores de la cara (piel, pelo, barba) para el dibujo. */
export function faceColors(p) {
  return { skin: skinOf(p).hex, hair: hairOf(p).hex, beard: beardOf(p).hex }
}

/**
 * Contraste personal: qué tanta diferencia hay entre la piel y el pelo o la barba.
 * 'alto' (piel clara y pelo oscuro, o al revés), 'medio' o 'bajo'.
 */
export function personalContrast(p) {
  const skin = hsl(skinOf(p).hex).l
  const marks = []
  if (!p.bald) marks.push(hsl(hairOf(p).hex).l)
  if (p.beard && p.beard !== 'ninguna') marks.push(hsl(beardOf(p).hex).l)
  if (!marks.length) return 'bajo'
  const d = Math.max(...marks.map((l) => Math.abs(skin - l)))
  return d > 0.5 ? 'alto' : d > 0.28 ? 'medio' : 'bajo'
}

/**
 * Qué tan bien le queda un color cerca de la cara a la persona.
 * Devuelve { score (-2 a 2), why }.
 */
export function personalFit(colorId, p) {
  const c = colorInfo(colorId)
  const skin = hsl(skinOf(p).hex)
  let score = 0
  const why = []
  // Subtono
  if (p.undertone === 'calido' || p.undertone === 'frio') {
    if (c.temp === p.undertone) { score += 1; why.push(p.undertone === 'calido' ? 'es un color cálido, como tu subtono' : 'es un color frío, como tu subtono') }
    else if (c.temp !== 'neutro' && !c.neutro && c.s > 0.25) { score -= 1; why.push('su temperatura es contraria a tu subtono y puede apagarte la cara') }
  }
  // Muy parecido a la piel: te "borra"
  if (Math.abs(c.l - skin.l) < 0.1 && hueDiff(c.h, skin.h) < 25 && c.s < 0.55) { score -= 1; why.push('se parece mucho a tu tono de piel y puedes verte deslavado') }
  // Contraste con la piel
  if (Math.abs(c.l - skin.l) > 0.35) { score += 0.5; why.push('hace buen contraste con tu piel') }
  // Pieles oscuras lucen muy bien colores intensos y claros; pieles muy claras, mejor sin colores chillones pálidos
  if (skin.l < 0.45 && c.s > 0.4 && c.l > 0.35) { score += 0.5; why.push('los colores vivos resaltan en pieles morenas y oscuras') }
  if (skin.l > 0.78 && c.l > 0.85 && !c.neutro) { score -= 0.5; why.push('un color tan pálido se confunde con piel muy clara') }
  // Repite el color del pelo o de la barba
  const marks = []
  if (!p.bald) marks.push(hsl(hairOf(p).hex))
  if (p.beard && p.beard !== 'ninguna') marks.push(hsl(beardOf(p).hex))
  if (marks.some((m) => Math.abs(m.l - c.l) < 0.1 && (m.s < 0.15 || hueDiff(m.h, c.h) < 25))) { score += 0.5; why.push(`repite el color de tu ${p.beard !== 'ninguna' && p.bald ? 'barba' : 'pelo'} y se ve armónico`) }
  if (p.hair === 'canoso' && !p.bald && ['azul-marino', 'gris', 'gris-oscuro', 'vinotinto', 'celeste', 'lila'].includes(c.id)) { score += 0.5; why.push('el pelo canoso luce muy bien con este color') }
  if (p.hair === 'pelirrojo' && !p.bald && ['verde-oliva', 'verde-bosque', 'azul-marino', 'camel', 'crema', 'turquesa'].includes(c.id)) { score += 0.5; why.push('resalta el pelo rojizo') }
  return { score: Math.max(-2, Math.min(2, score)), why }
}

// ---------- Calificación ----------

/** Prendas puestas con su color. */
function worn(outfit) {
  const list = []
  for (const k of GARMENT_ORDER) {
    const id = outfit[k]
    if (!id) continue
    // El suéter tapa la camisa: casi no se ve
    let area = GARMENTS[k].area
    if (k === 'top' && outfit.outer) area = outfit.outerType === 'sueter' ? 0.03 : 0.12
    list.push({ k, id, c: colorInfo(id), area })
  }
  return list
}
const nm = (id) => colorInfo(id).name

/**
 * Califica un outfit. Devuelve { score 0-100, verdict: 'bien'|'cuidado'|'mal', notes: [{ kind, text }] }.
 * kind: 'ok' (bien), 'warn' (cuidado), 'bad' (mejor cambiar) o 'tip' (consejo).
 */
export function rateOutfit(outfit, profile = DEFAULT_PROFILE, occasion = 'casual') {
  const notes = []
  const ok = (text) => notes.push({ kind: 'ok', text })
  const warn = (text) => notes.push({ kind: 'warn', text })
  const bad = (text) => notes.push({ kind: 'bad', text })
  const tip = (text) => notes.push({ kind: 'tip', text })
  const items = worn(outfit)
  const main = items.filter((i) => i.k !== 'shoes' && i.k !== 'belt')
  const get = (k) => items.find((i) => i.k === k)

  // 1. Cuántos colores llamativos hay
  const loud = []
  for (const i of main) if (!i.c.neutro && !loud.some((x) => hueDiff(x.c.h, i.c.h) < 20 && Math.abs(x.c.l - i.c.l) < 0.25)) loud.push(i)
  const distinct = new Set(items.map((i) => i.c.hex)).size
  if (loud.length === 0) ok('Todo en colores neutros: es una base segura que nunca falla.')
  else if (loud.length === 1) ok(`Un solo color protagonista (${loud[0].c.name}) sobre neutros: es la regla más fácil para verse bien.`)
  else if (loud.length === 2) {
    const [a, b] = loud
    const d = hueDiff(a.c.h, b.c.h)
    if (d < 35) ok(`${a.c.name} y ${b.c.name} son colores vecinos: combinan de forma suave.`)
    else if (d > 150) {
      if (a.c.s > 0.55 && b.c.s > 0.55 && a.c.l > 0.3 && b.c.l > 0.3) warn(`${a.c.name} y ${b.c.name} son opuestos y los dos muy vivos: chocan. Baja uno a un tono más apagado.`)
      else ok(`${a.c.name} y ${b.c.name} son complementarios: hacen buen contraste.`)
    } else warn(`${a.c.name} y ${b.c.name} no tienen una relación clara. Prueba cambiar uno por un neutro.`)
  } else bad(`Hay ${loud.length} colores llamativos: es demasiado. Deja uno o dos y el resto en neutros (gris, azul marino, beige, blanco…).`)
  if (distinct > 4) warn(`Hay ${distinct} colores distintos. Lo ideal son 3, máximo 4.`)

  // 2. Regla 60-30-10: un color no debería ser todo y fuerte a la vez
  const loudArea = items.filter((i) => !i.c.neutro).reduce((a, i) => a + i.area, 0)
  if (loudArea > 0.6 && occasion !== 'fiesta') warn('Hay mucho color fuerte. Usa la regla 60-30-10: 60% un neutro, 30% otro y 10% de color de acento.')

  // 3. Contraste entre arriba y abajo
  const upper = get('outer')?.k && outfit.outerType === 'sueter' ? get('outer') : get('top')
  const low = get('bottom')
  if (upper && low) {
    const dl = Math.abs(upper.c.l - low.c.l)
    const same = hueDiff(upper.c.h, low.c.h) < 20 || (upper.c.s < 0.15 && low.c.s < 0.15)
    if (dl < 0.07 && same && upper.c.hex !== low.c.hex) warn(`La ${outfit.outer && outfit.outerType === 'sueter' ? 'parte de arriba' : 'camisa'} y el pantalón son casi del mismo tono pero no iguales: parece un error. Mejor que contrasten o que sean idénticos.`)
    else if (dl < 0.07 && same) tip('Arriba y abajo del mismo color: un look monocromático. Funciona si cambias las texturas.')
    else if (dl > 0.25) ok('Buen contraste entre arriba y abajo.')
    const pair = [upper.id, low.id]
    if (pair.includes('negro') && pair.includes('azul-marino')) warn('Negro y azul marino juntos se pueden confundir y parecer un error. Separa con un color claro.')
    if (low.id === 'jean' && upper.id === 'jean') warn('Jean con jean es difícil: si lo usas, que los tonos sean bien distintos.')
  }

  // 4. Zapatos y cinturón
  const shoes = get('shoes')
  const belt = get('belt')
  if (shoes && belt) {
    if (LEATHER.includes(shoes.id)) {
      if (shoes.id === belt.id) ok('Zapatos y cinturón del mismo color: detalle de alguien que sabe vestirse.')
      else if ((shoes.id === 'negro') !== (belt.id === 'negro')) bad('Zapatos y cinturón no combinan (negro con café). Usa los dos negros o los dos café.')
      else warn('Zapatos y cinturón son café de distinto tono: queda mejor si son del mismo tono.')
    } else tip('Con tenis o zapatos de tela, el cinturón puede ser del color que quieras, mejor discreto.')
  }
  if (shoes && low) {
    if (low.id === 'negro' && ['cafe', 'camel'].includes(shoes.id)) (occasion === 'formal' ? bad : warn)('Pantalón negro con zapatos café claro no queda bien. Con negro van zapatos negros.')
    if (low.id === 'azul-marino' && ['cafe', 'camel', 'cafe-oscuro'].includes(shoes.id)) ok('Azul marino con zapatos café es una combinación clásica y elegante.')
    if (['beige', 'arena', 'verde-oliva', 'crema', 'camel'].includes(low.id) && ['cafe', 'cafe-oscuro'].includes(shoes.id)) ok('Pantalón de tono tierra con zapatos café: combinación clásica.')
    if (['gris', 'gris-oscuro'].includes(low.id) && ['negro', 'cafe-oscuro'].includes(shoes.id)) ok('Gris con zapatos negros o café oscuro: sobrio y elegante.')
    if (low.id === 'jean' && shoes.id === 'blanco' && occasion === 'casual') ok('Jean con tenis blancos: el clásico casual.')
    if (Math.abs(shoes.c.l - low.c.l) < 0.05 && shoes.c.hex !== low.c.hex && shoes.id !== 'negro') tip('Zapatos casi del mismo tono que el pantalón: se ve bien si son claramente más oscuros o claramente distintos.')
  }

  // 5. La ocasión
  if (occasion === 'formal') {
    if (outfit.topType === 'camiseta') bad('Para algo formal, mejor camisa en lugar de camiseta.')
    if (shoes && ['blanco', 'gris', 'beige'].includes(shoes.id)) bad('Para algo formal van zapatos de cuero negros o café, no tenis.')
    if (!outfit.outer) tip('Para algo formal, una chaqueta o saco oscuro sube mucho el nivel.')
    if (low && ['jean', 'beige', 'arena', 'blanco', 'crema'].includes(low.id)) warn('Para algo formal es mejor un pantalón oscuro (azul marino, gris oscuro o negro).')
    if (loud.some((i) => i.c.s > 0.5 && i.c.l > 0.4)) warn('Para algo formal, mejor colores sobrios: deja el color vivo para la corbata o un detalle.')
  }
  if (occasion === 'trabajo') {
    if (outfit.topType === 'camiseta') warn('Para el trabajo suele verse mejor una camisa o un suéter.')
    if (loud.length > 1) warn('Para el trabajo, mejor un solo color llamativo.')
  }
  if (occasion === 'casual' && shoes && LEATHER.includes(shoes.id) && outfit.topType === 'camiseta') tip('Con camiseta también quedan muy bien unos tenis blancos.')
  if (occasion === 'fiesta' && loud.length === 0) tip('Para una fiesta puedes darte un gusto: un color con personalidad en la camisa o la chaqueta.')

  // 6. La persona: colores cerca de la cara
  const face = []
  if (outfit.scarf) face.push(['bufanda', outfit.scarf])
  if (outfit.outer) face.push([outfit.outerType === 'sueter' ? 'suéter' : 'chaqueta', outfit.outer])
  if (!outfit.outer || outfit.outerType === 'chaqueta') face.push([outfit.topType === 'camiseta' ? 'camiseta' : 'camisa', outfit.top])
  if (outfit.hat) face.push(['gorro', outfit.hat])
  const nearest = face[0]
  if (nearest) {
    const fit = personalFit(nearest[1], profile)
    if (fit.score >= 1) ok(`El color de ${nearest[0] === 'suéter' ? 'el' : 'la'} ${nearest[0]} (${nm(nearest[1])}) te favorece: ${fit.why[0]}.`)
    else if (fit.score <= -1) warn(`${nearest[0] === 'suéter' ? 'El' : 'La'} ${nearest[0]} ${nm(nearest[1])} cerca de la cara puede no favorecerte: ${fit.why[0]}.`)
  }
  for (const [label, id] of face.slice(1)) {
    const fit = personalFit(id, profile)
    if (fit.score <= -1.5) warn(`El ${label} ${nm(id)}: ${fit.why[0]}.`)
  }
  const pc = personalContrast(profile)
  if (upper && low) {
    const outfitContrast = Math.abs(upper.c.l - low.c.l)
    if (pc === 'alto' && outfitContrast < 0.15) tip('Tienes contraste personal alto (piel y pelo o barba muy distintos): te quedan muy bien combinaciones con contraste, como claro con oscuro.')
    if (pc === 'bajo' && outfitContrast > 0.6) tip('Tu contraste personal es suave: un contraste tan fuerte como blanco con negro puede robarte protagonismo. Prueba tonos más cercanos.')
  }

  let score = 100
  for (const n of notes) score -= n.kind === 'bad' ? 30 : n.kind === 'warn' ? 12 : 0
  score = Math.max(0, Math.min(100, score))
  const verdict = score >= 80 ? 'bien' : score >= 55 ? 'cuidado' : 'mal'
  const order = { bad: 0, warn: 1, ok: 2, tip: 3 }
  notes.sort((a, b) => order[a.kind] - order[b.kind])
  return { score, verdict, notes }
}

export const VERDICTS = {
  bien: { icon: '✅', text: 'Combina muy bien' },
  cuidado: { icon: '⚠️', text: 'Se puede, con cuidado' },
  mal: { icon: '❌', text: 'Mejor cambiar algo' },
}

// ---------- Sugerencias ----------

/** Cinturón que va con unos zapatos. */
export const beltFor = (shoes) => (LEATHER.includes(shoes) ? shoes : shoes === 'blanco' || shoes === 'beige' ? 'camel' : 'negro')

/**
 * Mejores combinaciones dejando fija una prenda. Devuelve hasta `n` outfits ordenados por puntaje,
 * cada uno { outfit, score, verdict }.
 */
export function suggest(fixedKey, fixedColor, profile = DEFAULT_PROFILE, occasion = 'casual', base = DEFAULT_OUTFIT, n = 5) {
  const pick = (k) => (k === fixedKey ? [fixedColor] : null)
  const tops = pick('top') || ['blanco', 'celeste', 'gris-claro', 'azul-marino', 'negro', 'crema', 'verde-oliva', 'vinotinto', 'rosado-palo', 'mostaza', 'verde-bosque', 'terracota', 'lila', 'jean', 'camel']
  const bottoms = pick('bottom') || ['jean', 'azul-marino', 'negro', 'gris-oscuro', 'gris', 'beige', 'arena', 'verde-oliva', 'blanco', 'cafe']
  const shoesL = pick('shoes') || ['negro', 'cafe-oscuro', 'cafe', 'camel', 'blanco']
  const outers = pick('outer') || (occasion === 'formal' ? ['azul-marino', 'gris-oscuro', 'negro', 'camel', 'gris'] : [null, 'azul-marino', 'gris-oscuro', 'camel', 'verde-oliva', 'jean', 'beige'])
  const res = []
  for (const top of tops) for (const bottom of bottoms) for (const shoes of shoesL) for (const outer of outers) {
    if (fixedKey !== 'top' && top === bottom) continue
    const outfit = {
      ...base,
      top, bottom, shoes, outer,
      topType: occasion === 'formal' || occasion === 'trabajo' ? 'camisa' : base.topType,
      belt: fixedKey === 'belt' ? fixedColor : (base.belt === null ? null : beltFor(shoes)),
      hat: fixedKey === 'hat' ? fixedColor : base.hat,
      scarf: fixedKey === 'scarf' ? fixedColor : base.scarf,
    }
    const r = rateOutfit(outfit, profile, occasion)
    // Pequeño premio a lo que favorece a la persona cerca de la cara
    const face = outer && outfit.outerType === 'sueter' ? outer : top
    const bonus = personalFit(face, profile).score * 3
    const goods = r.notes.filter((x) => x.kind === 'ok').length
    res.push({ outfit, score: r.score, verdict: r.verdict, rank: r.score + bonus + goods * 1.5 })
  }
  res.sort((a, b) => b.rank - a.rank)
  // Variedad: no repetir la misma camisa y pantalón
  const out = []
  const seen = new Set()
  for (const r of res) {
    const key = `${r.outfit.top}|${r.outfit.bottom}`
    const keyTop = `t:${r.outfit.top}`
    if (seen.has(key) || (fixedKey !== 'top' && seen.has(keyTop) && out.length < n - 1)) continue
    seen.add(key)
    seen.add(keyTop)
    out.push(r)
    if (out.length >= n) break
  }
  return out
}

/** Paleta personal: los colores que más favorecen cerca de la cara y los que conviene evitar. */
export function personalPalette(profile) {
  const rated = CLOTHES.map((c) => ({ ...c, ...personalFit(c.id, profile) }))
  const sorted = [...rated].sort((a, b) => b.score - a.score)
  return {
    best: sorted.filter((c) => c.score > 0).slice(0, 8),
    avoid: sorted.filter((c) => c.score < 0).reverse().slice(0, 5),
    contrast: personalContrast(profile),
  }
}
