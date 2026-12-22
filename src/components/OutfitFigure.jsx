/** Figura de un hombre de frente (SVG plano) para probar combinaciones de ropa.
 *  Cada prenda es clicable; la prenda seleccionada se marca con un contorno dorado. */

const GOLD = '#d4af37'

import { useId } from 'react'

/** Convierte "#rgb" o "#rrggbb" a [r, g, b]. */
function toRgb(hex) {
  let h = String(hex || '#888888').replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h.slice(0, 6), 16)
  if (Number.isNaN(n)) return [136, 136, 136]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const toHex = (rgb) => '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')

/** Oscurece (amount < 0) o aclara (amount > 0) un color. amount va de -1 a 1. */
function shade(hex, amount) {
  const rgb = toRgb(hex)
  const target = amount < 0 ? 0 : 255
  const t = Math.abs(amount)
  return toHex(rgb.map((v) => v + (target - v) * t))
}

/** Luminosidad percibida (0 = negro, 1 = blanco). */
function luma(hex) {
  const [r, g, b] = toRgb(hex)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

/** Colores derivados de una prenda: contorno, pliegues y brillo, legibles en colores muy claros y muy oscuros. */
function tones(hex) {
  const l = luma(hex)
  if (l < 0.18) return { line: shade(hex, 0.32), fold: shade(hex, 0.12), hi: shade(hex, 0.22) }
  if (l > 0.85) return { line: shade(hex, -0.3), fold: shade(hex, -0.1), hi: shade(hex, -0.05) }
  return { line: shade(hex, -0.38), fold: shade(hex, -0.14), hi: shade(hex, 0.18) }
}

/* ---------- Geometría (la mitad izquierda se refleja para la derecha) ---------- */
const MIRROR = 'translate(240 0) scale(-1 1)'

const P = {
  torso: 'M106 126 Q84 129 68 137 Q58 143 58 162 L61 272 Q120 279 179 272 L182 162 Q182 143 172 137 Q156 129 134 126 Q120 135 106 126 Z',
  sleeveLong: 'M66 138 Q50 142 48 166 L37 286 Q45 292 55 290 L71 186 Z',
  sleeveShort: 'M66 138 Q50 142 48 166 L45 202 Q57 207 69 202 L71 186 Z',
  forearm: 'M47 196 L37 286 Q45 292 55 290 L67 198 Z',
  shirtCollar: 'M107 117 L99 141 L119 135 Z',
  pants: 'M61 266 L179 266 L182 306 L170 484 L126 484 L121.5 322 L118.5 322 L114 484 L70 484 L58 306 Z',
  shoe: 'M71 480 L114 480 L116 497 Q116 503 108 503 L60 503 Q52 503 54 495 Q58 484 71 480 Z',
  jacketBody: 'M107 127 Q82 130 66 137 Q55 144 55 164 L57 306 Q86 312 116 308 L116 238 L98 166 Z',
  jacketLapel: 'M107 127 L93 151 L102 157 L98 166 L116 238 L103 160 L110 132 Z',
  jacketSleeve: 'M66 136 Q47 141 46 166 L34 288 Q45 295 57 293 L73 186 Z',
  sweaterBody: 'M106 126 Q83 129 67 137 Q56 144 56 163 L58 294 Q120 302 182 294 L184 163 Q184 144 173 137 Q157 129 134 126 Q120 137 106 126 Z',
  sweaterSleeve: 'M66 137 Q48 141 47 166 L35 284 Q45 291 56 289 L72 186 Z',
  scarfBand: 'M101 116 Q120 125 139 116 L144 133 Q120 145 96 133 Z',
  scarfTail: 'M124 134 L141 131 L148 214 L129 217 Z',
  hair: 'M90 76 Q84 40 116 33 Q146 30 152 58 Q153 68 150 76 Q147 60 140 54 Q126 60 106 53 Q96 58 92 76 Z',
  beanie: 'M87 64 Q85 26 120 24 Q155 26 153 64 Z',
  beardShort: 'M91 78 Q93 105 120 110 Q147 105 149 78 Q147 94 136 98 Q120 92 104 98 Q93 94 91 78 Z',
  beardFull: 'M90 72 Q87 118 120 124 Q153 118 150 72 Q146 92 137 95 Q120 90 103 95 Q94 92 90 72 Z',
  mustache: 'M107 92 Q114 85 120 89 Q126 85 133 92 Q126 92 120 93 Q114 92 107 92 Z',
}

/** Siluetas de cada prenda (para el contorno de selección). */
function silhouettes(key, o) {
  const both = (d) => [{ d }, { d, m: true }]
  switch (key) {
    case 'top':
      return [{ d: P.torso }, ...both(o.topType === 'camiseta' ? P.sleeveShort : P.sleeveLong)]
    case 'bottom':
      return [{ d: P.pants }]
    case 'shoes':
      return both(P.shoe)
    case 'belt':
      return [{ d: 'M60 261 L180 261 L180.5 273 L59.5 273 Z' }]
    case 'outer':
      return o.outerType === 'sueter'
        ? [{ d: P.sweaterBody }, ...both(P.sweaterSleeve)]
        : [...both(P.jacketBody), ...both(P.jacketSleeve)]
    case 'scarf':
      return [{ d: P.scarfBand }, { d: P.scarfTail }]
    case 'hat':
      return [{ d: 'M86 70 Q83 24 120 22 Q157 24 154 70 Z' }]
    default:
      return []
  }
}

function Garment({ id, label, onSelect, children }) {
  return (
    <g data-garment={id} onClick={() => onSelect?.(id)} style={{ cursor: 'pointer' }}>
      <title>{label}</title>
      {children}
    </g>
  )
}

/** Dibuja una forma y su reflejo. */
function Pair({ d, ...rest }) {
  return (
    <>
      <path d={d} {...rest} />
      <path d={d} transform={MIRROR} {...rest} />
    </>
  )
}

export default function OutfitFigure({
  skin = '#e0b48f',
  hair = '#3b2a20',
  bald = false,
  beard = 'ninguna',
  beardColor,
  colors = {},
  topType = 'camisa',
  outerType = 'chaqueta',
  selected = null,
  onSelect,
}) {
  const c = {
    top: colors.top || '#ffffff',
    bottom: colors.bottom || '#3a4a6b',
    shoes: colors.shoes || '#3b2a20',
    outer: colors.outer || null,
    belt: colors.belt || null,
    hat: colors.hat || null,
    scarf: colors.scarf || null,
  }
  const sk = { base: skin, line: shade(skin, -0.32), dark: shade(skin, -0.16), cheek: shade(skin, -0.08) }
  const bc = beardColor || hair || shade(skin, -0.5)
  const browColor = bald ? (hair || (beard !== 'ninguna' ? bc : shade(skin, -0.45))) : hair
  const eye = '#2a2420'
  const sw = 1.6 // grosor de contorno
  const tee = topType === 'camiseta'
  const sweater = c.outer && outerType === 'sueter'
  const jacket = c.outer && outerType !== 'sueter'

  const t = (hex) => tones(hex)
  const top = t(c.top)
  const bot = t(c.bottom)
  const sh = t(c.shoes)

  const labels = {
    top: tee ? 'Camiseta' : 'Camisa',
    bottom: 'Pantalón',
    outer: outerType === 'sueter' ? 'Suéter' : 'Chaqueta',
    shoes: 'Zapatos',
    belt: 'Cinturón',
    hat: 'Gorro',
    scarf: 'Bufanda',
  }

  const maskId = 'hl' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const showHL = selected && (['top', 'bottom', 'shoes'].includes(selected) || c[selected])

  const hl = showHL ? silhouettes(selected, { topType, outerType }) : []

  return (
    <svg
      viewBox="0 0 240 520"
      width="100%"
      style={{ maxHeight: '70vh', display: 'block', margin: '0 auto' }}
      role="img"
      aria-label="Figura con la combinación de ropa"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/* Sombra en el suelo */}
      <ellipse cx="120" cy="506" rx="78" ry="8" fill="#000" opacity="0.12" />

      {/* Piel del cuerpo: cuello, antebrazos y manos */}
      <g pointerEvents="none">
        <path d="M108 96 L108 128 Q120 136 132 128 L132 96 Z" fill={sk.base} stroke={sk.line} strokeWidth={sw} />
        <path d="M108 112 Q120 120 132 112 L132 118 Q120 126 108 118 Z" fill={sk.dark} opacity="0.6" />
        {tee && <Pair d={P.forearm} fill={sk.base} stroke={sk.line} strokeWidth={sw} />}
        <Pair d="M46 289 Q36 294 37 304 Q38 314 46 314 Q55 314 56 302 Q57 292 52 290 Z" fill={sk.base} stroke={sk.line} strokeWidth={sw} />
      </g>

      {/* Pantalón */}
      <Garment id="bottom" label={labels.bottom} onSelect={onSelect}>
        <path d={P.pants} fill={c.bottom} stroke={bot.line} strokeWidth={sw} />
        <path d="M120 270 L120 322" stroke={bot.line} strokeWidth="1.2" fill="none" />
        <path d="M84 270 Q86 286 98 290 M156 270 Q154 286 142 290" stroke={bot.line} strokeWidth="1.1" fill="none" opacity="0.8" />
        <path d="M92 380 Q96 386 100 382 M140 382 Q144 386 148 380" stroke={bot.fold} strokeWidth="2" fill="none" />
        <path d="M95 300 L93 470 M145 300 L147 470" stroke={bot.fold} strokeWidth="1.4" fill="none" opacity="0.7" />
      </Garment>

      {/* Zapatos */}
      <Garment id="shoes" label={labels.shoes} onSelect={onSelect}>
        <Pair d={P.shoe} fill={c.shoes} stroke={sh.line} strokeWidth={sw} />
        <Pair d="M53 498 L116 498" stroke={sh.line} strokeWidth="2.4" fill="none" />
        <Pair d="M66 488 Q72 485 80 486" stroke={sh.hi} strokeWidth="2.2" fill="none" />
      </Garment>

      {/* Camisa / camiseta */}
      <Garment id="top" label={labels.top} onSelect={onSelect}>
        <path d={P.torso} fill={c.top} stroke={top.line} strokeWidth={sw} />
        <path d="M84 200 Q90 232 86 262 M156 200 Q150 232 154 262" stroke={top.fold} strokeWidth="1.6" fill="none" />
        <Pair d={tee ? P.sleeveShort : P.sleeveLong} fill={c.top} stroke={top.line} strokeWidth={sw} />
        {tee ? (
          <>
            <path d="M106 126 Q120 135 134 126" stroke={top.line} strokeWidth="4.5" fill="none" />
            <path d="M106 126 Q120 135 134 126" stroke={top.fold} strokeWidth="2.5" fill="none" />
            <Pair d="M45 199 Q57 204 69 199" stroke={top.line} strokeWidth="1.2" fill="none" />
          </>
        ) : (
          <>
            <path d="M120 134 L120 270" stroke={top.line} strokeWidth="1.2" fill="none" />
            {[152, 178, 204, 230, 256].map((y) => (
              <circle key={y} cx="123.5" cy={y} r="1.8" fill={top.fold} stroke={top.line} strokeWidth="0.8" />
            ))}
            <Pair d={P.shirtCollar} fill={c.top} stroke={top.line} strokeWidth={sw} />
            <Pair d="M38 278 L55 282" stroke={top.line} strokeWidth="1.2" fill="none" />
            <path d="M58 180 Q62 196 60 210" stroke={top.fold} strokeWidth="1.4" fill="none" />
          </>
        )}
      </Garment>

      {/* Cinturón */}
      {c.belt && (
        <Garment id="belt" label={labels.belt} onSelect={onSelect}>
          <path d="M60 262 L180 262 L180.5 273 L59.5 273 Z" fill={c.belt} stroke={t(c.belt).line} strokeWidth="1.2" />
          <rect x="112" y="260.5" width="16" height="14" rx="2.5" fill="none" stroke="#c9b27a" strokeWidth="2.4" />
          <path d="M120 263 L120 272" stroke="#c9b27a" strokeWidth="1.6" />
          <path d="M100 263 L100 272 M140 263 L140 272" stroke={t(c.belt).line} strokeWidth="1.6" opacity="0.7" />
        </Garment>
      )}

      {/* Chaqueta o suéter */}
      {jacket && (
        <Garment id="outer" label={labels.outer} onSelect={onSelect}>
          <Pair d={P.jacketBody} fill={c.outer} stroke={t(c.outer).line} strokeWidth={sw} />
          <Pair d={P.jacketLapel} fill={t(c.outer).fold} stroke={t(c.outer).line} strokeWidth="1.3" />
          <Pair d="M72 236 L96 236" stroke={t(c.outer).line} strokeWidth="1.4" fill="none" />
          <Pair d="M66 152 L82 150" stroke={t(c.outer).line} strokeWidth="1.2" fill="none" />
          <circle cx="110" cy="262" r="2.4" fill={t(c.outer).hi} stroke={t(c.outer).line} strokeWidth="0.8" />
          <Pair d={P.jacketSleeve} fill={c.outer} stroke={t(c.outer).line} strokeWidth={sw} />
          <Pair d="M38 270 Q48 274 58 272" stroke={t(c.outer).line} strokeWidth="1.1" fill="none" />
          <Pair d="M55 190 Q58 206 56 222" stroke={t(c.outer).fold} strokeWidth="1.6" fill="none" />
        </Garment>
      )}
      {sweater && (
        <Garment id="outer" label={labels.outer} onSelect={onSelect}>
          <path d={P.sweaterBody} fill={c.outer} stroke={t(c.outer).line} strokeWidth={sw} />
          <path d="M59 282 Q120 290 182 282" stroke={t(c.outer).line} strokeWidth="1.2" fill="none" />
          {Array.from({ length: 21 }, (_, i) => 64 + i * 5.6).map((x) => (
            <path key={x} d={`M${x} ${283 + Math.abs(120 - x) * -0.02} l0 ${10}`} stroke={t(c.outer).fold} strokeWidth="1.2" />
          ))}
          <path d="M86 196 Q92 236 88 270 M154 196 Q148 236 152 270" stroke={t(c.outer).fold} strokeWidth="1.6" fill="none" />
          <Pair d={P.sweaterSleeve} fill={c.outer} stroke={t(c.outer).line} strokeWidth={sw} />
          <Pair d="M37 272 Q47 277 58 275" stroke={t(c.outer).line} strokeWidth="1.2" fill="none" />
          <path d="M105 125 Q120 138 135 125" stroke={t(c.outer).line} strokeWidth="6" fill="none" />
          <path d="M105 125 Q120 138 135 125" stroke={t(c.outer).fold} strokeWidth="4" fill="none" />
          {!tee && <Pair d="M108 118 L102 136 L118 133 Z" fill={c.top} stroke={top.line} strokeWidth="1.3" />}
        </Garment>
      )}

      {/* Bufanda */}
      {c.scarf && (
        <Garment id="scarf" label={labels.scarf} onSelect={onSelect}>
          <path d={P.scarfTail} fill={c.scarf} stroke={t(c.scarf).line} strokeWidth={sw} />
          <path d="M126 160 L143 158 M127 186 L145 184" stroke={t(c.scarf).fold} strokeWidth="2.2" />
          <path d="M131 217 L130.5 224 M135.5 216.5 L135 224 M140 216 L140 223 M144.5 215.5 L145 222" stroke={t(c.scarf).line} strokeWidth="1.6" />
          <path d={P.scarfBand} fill={c.scarf} stroke={t(c.scarf).line} strokeWidth={sw} />
          <path d="M100 124 Q120 133 140 124" stroke={t(c.scarf).fold} strokeWidth="1.8" fill="none" />
        </Garment>
      )}

      {/* Cabeza */}
      <g pointerEvents="none">
        <ellipse cx="90" cy="77" rx="6.5" ry="9.5" fill={sk.base} stroke={sk.line} strokeWidth={sw} />
        <ellipse cx="150" cy="77" rx="6.5" ry="9.5" fill={sk.base} stroke={sk.line} strokeWidth={sw} />
        <path d="M89 73 Q92 77 90 81 M151 73 Q148 77 150 81" stroke={sk.line} strokeWidth="1.1" fill="none" />
        <path d="M91 70 Q90 36 120 34 Q150 36 149 70 Q149 96 138 106 Q129 113 120 113 Q111 113 102 106 Q91 96 91 70 Z" fill={sk.base} stroke={sk.line} strokeWidth={sw} />
        {bald && <ellipse cx="108" cy="45" rx="7" ry="3.5" fill="#fff" opacity="0.35" transform="rotate(-20 108 45)" />}
        {!bald && <path d={P.hair} fill={hair} stroke={shade(hair, luma(hair) < 0.18 ? 0.25 : -0.3)} strokeWidth="1.3" />}
        {/* Cara */}
        <path d="M102 65 Q108 61 115 64 M125 64 Q132 61 138 65" stroke={browColor} strokeWidth="2.8" fill="none" />
        <ellipse cx="109" cy="74" rx="2.6" ry="3.1" fill={eye} />
        <ellipse cx="131" cy="74" rx="2.6" ry="3.1" fill={eye} />
        <circle cx="110" cy="73" r="0.9" fill="#fff" />
        <circle cx="132" cy="73" r="0.9" fill="#fff" />
        <path d="M120 77 Q117 86 119 88 Q121 89 123 88" stroke={sk.line} strokeWidth="1.4" fill="none" />
        <ellipse cx="102" cy="88" rx="5" ry="3" fill="#e07a6a" opacity="0.18" />
        <ellipse cx="138" cy="88" rx="5" ry="3" fill="#e07a6a" opacity="0.18" />
        {beard === 'corta' && (
          <>
            <path d={P.beardShort} fill={bc} opacity="0.85" />
            <path d="M109 92 Q114 89 120 90.5 Q126 89 131 92" stroke={bc} strokeWidth="2.4" fill="none" opacity="0.85" />
          </>
        )}
        {beard === 'completa' && (
          <>
            <path d={P.beardFull} fill={bc} stroke={shade(bc, luma(bc) < 0.18 ? 0.2 : -0.25)} strokeWidth="1.1" />
            <path d={P.mustache} fill={bc} stroke={shade(bc, luma(bc) < 0.18 ? 0.2 : -0.25)} strokeWidth="1" />
          </>
        )}
        <path d="M112 97 Q120 102 128 97" stroke={beard !== 'ninguna' ? shade(bc, luma(bc) < 0.25 ? 0.4 : -0.5) : shade(skin, -0.45)} strokeWidth="1.8" fill="none" />
      </g>

      {/* Gorro */}
      {c.hat && (
        <Garment id="hat" label={labels.hat} onSelect={onSelect}>
          <path d={P.beanie} fill={c.hat} stroke={t(c.hat).line} strokeWidth={sw} />
          {[100, 110, 120, 130, 140].map((x) => (
            <path key={x} d={`M${x} ${36 + Math.abs(120 - x) * 0.25} Q${x + (x - 120) * 0.1} 48 ${x + (x - 120) * 0.12} 58`} stroke={t(c.hat).fold} strokeWidth="1.3" fill="none" />
          ))}
          <rect x="85" y="56" width="70" height="14" rx="6" fill={c.hat} stroke={t(c.hat).line} strokeWidth={sw} />
          {Array.from({ length: 11 }, (_, i) => 91 + i * 5.8).map((x) => (
            <path key={x} d={`M${x} 59 l0 8`} stroke={t(c.hat).fold} strokeWidth="1.2" />
          ))}
        </Garment>
      )}

      {/* Contorno de la prenda seleccionada (encima de todo) */}
      {showHL && (
        <g pointerEvents="none">
          {/* La máscara oculta la parte del trazo que cae dentro de la prenda: queda solo el contorno exterior */}
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="520">
              <rect width="240" height="520" fill="#fff" />
              {hl.map((s, i) => <path key={i} d={s.d} transform={s.m ? MIRROR : undefined} fill="#000" />)}
            </mask>
          </defs>
          <g fill="none" mask={`url(#${maskId})`}>
            {hl.map((s, i) => (
              <g key={i} transform={s.m ? MIRROR : undefined}>
                <path d={s.d} stroke="#3a2f12" strokeOpacity="0.45" strokeWidth="8" />
                <path d={s.d} stroke={GOLD} strokeWidth="6" strokeDasharray="9 7">
                  <animate attributeName="stroke-dashoffset" from="0" to="-32" dur="1.2s" repeatCount="indefinite" />
                </path>
              </g>
            ))}
          </g>
        </g>
      )}
    </svg>
  )
}
