// Dibujo esquemático de la figura armada (vista de frente), con las medidas reales de cada pieza.
// Cada elemento lleva el id de su pieza para poder resaltarla.
// Coordenadas en cm; y crece hacia abajo; la base del muñeco está en y = 0.

const FILL = '#e7eff9'
const r1 = (n) => Math.round(n * 100) / 100

const ellipse = (cx, cy, rx, ry, rot = 0) => ({ kind: 'ellipse', cx: r1(cx), cy: r1(cy), rx: r1(rx), ry: r1(ry), rot })
const capsule = (x, y, w, len, rot = 0) => ({ kind: 'rect', x: r1(x - w / 2), y: r1(y), w: r1(w), h: r1(len), rx: r1(w / 2), rot, ox: r1(x), oy: r1(y) })
const poly = (pts) => ({ kind: 'poly', points: pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ') })
const path = (d) => ({ kind: 'path', d })

/** Medidas de una pieza a partir de sus parámetros: { w, h } en cm. */
function dims(part) {
  const p = part.params
  switch (part.shape) {
    case 'esfera': case 'circulo': return { w: p.diameter, h: p.diameter }
    case 'ovoide': case 'gota': case 'pera': return { w: p.width, h: p.height }
    case 'cuerpo': return { w: p.bottom, h: p.height, top: p.top }
    case 'tubo': return { w: p.diameter, h: p.length }
    case 'cupula': return { w: p.diameter, h: p.depth }
    case 'cono': return { w: p.diameter, h: p.height }
    case 'hoja': return { w: p.width, h: p.length }
    case 'ovalo': return { w: p.width, h: p.length }
    case 'estrella': return { w: p.diameter, h: p.diameter }
    case 'rectangulo': return { w: p.width, h: p.height }
    default: return { w: 2, h: 2 }
  }
}

function starPoints(cx, cy, R, n, inner = 0.45) {
  const pts = []
  for (let i = 0; i < 2 * n; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2
    const r = i % 2 ? R * inner : R
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
  }
  return pts
}

function finish(items, extras = []) {
  // Caja que contiene todo
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  const grow = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  for (const it of items) {
    const g = it.shape
    if (g.kind === 'ellipse') { const r = Math.max(g.rx, g.ry); grow(g.cx - r, g.cy - r); grow(g.cx + r, g.cy + r) }
    else if (g.kind === 'rect') { const r = Math.max(g.w, g.h); grow(g.ox - r, g.oy - r); grow(g.ox + r, g.oy + r) }
    else if (g.kind === 'poly') g.points.split(' ').forEach((pt) => { const [x, y] = pt.split(',').map(Number); grow(x, y) })
    else if (g.box) { grow(g.box[0], g.box[1]); grow(g.box[2], g.box[3]) }
  }
  const pad = Math.max(x1 - x0, y1 - y0) * 0.06
  return { box: [r1(x0 - pad), r1(y0 - pad), r1(x1 - x0 + 2 * pad), r1(y1 - y0 + 2 * pad)], items, extras }
}

/** Figura de un muñeco del armador. */
export function modelFigure(modelId, parts) {
  const by = Object.fromEntries(parts.map((p) => [p.id, p]))
  const items = []
  const extras = []
  const add = (part, shape, z, fill) => items.push({ part: part.id, label: part.title, shape, z, fill: fill || part.tint || FILL })

  // Cuerpo y cabeza
  const body = by.cuerpo ? dims(by.cuerpo) : null
  const head = dims(by.cabeza)
  const hx = head.w / 2
  const hy = head.h / 2
  const H = body ? body.h : 0
  const cy = body ? -H - hy * 0.8 : -hy
  if (body) {
    const B = body.w / 2
    const T = body.top / 2
    add(by.cuerpo, { ...path(`M${-T},${-H} L${T},${-H} Q${B * 1.08},${-H * 0.45} ${B},${-H * 0.15} Q${B},0 0,0 Q${-B},0 ${-B},${-H * 0.15} Q${-B * 1.08},${-H * 0.45} ${-T},${-H} Z`), box: [-B * 1.1, -H, B * 1.1, 0] }, 2)
  }
  add(by.cabeza, ellipse(0, cy, hx, hy), 5)
  const onHead = (deg, k = 1) => {
    const a = (deg * Math.PI) / 180
    return [Math.sin(a) * hx * k, cy - Math.cos(a) * hy * k]
  }

  // Orejas
  if (by.orejas) {
    const e = dims(by.orejas)
    for (const s of [-1, 1]) {
      if (by.orejas.shape === 'cupula' || by.orejas.shape === 'circulo') {
        const [x, y] = onHead(s * 42, 0.92)
        add(by.orejas, ellipse(x, y, e.w / 2, e.w / 2), 4)
      } else if (by.orejas.shape === 'cono') {
        const [x, y] = onHead(s * 38, 0.82)
        const a = (s * 30 * Math.PI) / 180
        const tip = [x + Math.sin(a) * e.h * 1.5, y - Math.cos(a) * e.h * 1.5]
        const b1 = [x + Math.cos(a) * e.w / 2, y + Math.sin(a) * e.w / 2]
        const b2 = [x - Math.cos(a) * e.w / 2, y - Math.sin(a) * e.w / 2]
        add(by.orejas, poly([b1, tip, b2]), 4)
      } else if (by.orejas.shape === 'tubo') {
        const [x, y] = onHead(s * 18, 0.8)
        add(by.orejas, { ...capsule(x, y, e.w * 1.2, e.h, 180 + s * 12) }, 4)
      } else if (by.orejas.shape === 'hoja') {
        add(by.orejas, ellipse(s * hx * 0.92, cy + e.h * 0.18, e.w / 2, e.h / 2, s * -18), 6)
      }
    }
  }
  // Brazos o alas
  const armsPart = by.brazos || by.alas
  if (armsPart) {
    const a = dims(armsPart)
    for (const s of [-1, 1]) {
      if (by.brazos) {
        const T = body ? body.top / 2 : hx * 0.8
        const y = body ? -H + a.w * 0.4 : cy
        add(by.brazos, capsule(s * (T + a.w * 0.15), y, a.w, a.h, s * -18), 3)
      } else if (by.alas.shape === 'hoja') {
        add(by.alas, ellipse(s * hx * 0.98, cy + hy * 0.15, a.w / 2, a.h / 2, s * 22), 4)
      } else {
        add(by.alas, ellipse(s * hx * 0.95, cy + hy * 0.2, a.w * 0.28, a.w / 2, s * 15), 6)
      }
    }
  }
  // Piernas o patas
  if (by.piernas) {
    const l = dims(by.piernas)
    for (const s of [-1, 1]) {
      if (by.piernas.shape === 'ovalo') add(by.piernas, ellipse(s * hx * 0.38, -l.w * 0.2, l.h / 2, l.w * 0.4), 7)
      else if (body) add(by.piernas, capsule(s * body.w * 0.24, -l.w * 0.9, l.w, l.h * 0.75, 0), 6)
      else add(by.piernas, capsule(s * hx * 0.3, -l.w * 0.4, l.w, l.h, 0), 1)
    }
  }
  // Cola
  if (by.cola) {
    const t = dims(by.cola)
    const bx = body ? body.w / 2 : hx
    const by0 = body ? -H * 0.25 : cy + hy * 0.5
    if (by.cola.shape === 'esfera') add(by.cola, ellipse(bx * 0.95, by0, t.w / 2, t.w / 2), 1)
    else if (by.cola.shape === 'cono') add(by.cola, poly([[bx * 0.85, by0 - t.w / 2], [bx * 0.85 + t.h * 0.8, by0 - t.h * 0.7], [bx * 0.85, by0 + t.w / 2]]), 1)
    else add(by.cola, capsule(bx * 0.85, by0, t.w, t.h, -130), 1)
  }
  // Cara
  const muzzle = by.hocico ? dims(by.hocico) : null
  const ey = muzzle ? cy + hy * 0.02 : (body ? cy + hy * 0.05 : cy - hy * 0.3)
  const ex = hx * (muzzle ? 0.36 : 0.32)
  const er = Math.max(0.18, hx * 0.07)
  if (by.barriga) {
    const b = dims(by.barriga)
    add(by.barriga, ellipse(0, cy + hy - b.h / 2 - hy * 0.08, b.w / 2, b.h / 2), 6, '#ffffff')
  }
  if (by.hocico) add(by.hocico, ellipse(0, cy + hy * 0.35, muzzle.w / 2, (muzzle.w / 2) * 0.75), 7, '#fffdf8')
  for (const s of [-1, 1]) extras.push({ kind: 'eye', cx: r1(s * ex), cy: r1(ey), r: r1(er) })
  if (by.hocico) extras.push({ kind: 'nose', cx: 0, cy: r1(cy + hy * 0.25), r: r1(er * 1.2) })
  if (by.pico) {
    const p = dims(by.pico)
    const py = ey + er * 1.5
    add(by.pico, poly([[-p.w / 2, py], [p.w / 2, py], [0, py + p.h * 1.1]]), 8, by.pico.tint || '#f7b267')
  }
  return finish(items, extras)
}

/** Figura de las figuras 3D de varias piezas. */
export function compositeFigure(kind, parts) {
  const by = Object.fromEntries(parts.map((p) => [p.id, p]))
  const items = []
  const add = (part, shape, z, fill) => items.push({ part: part.id, label: part.title, shape, z, fill: fill || FILL })
  if (kind === 'hongo') {
    const c = dims(by.sombrero)
    const t = dims(by.tallo)
    const R = c.w / 2
    add(by.tallo, { ...path(`M${-t.w / 2},0 L${t.w / 2},0 L${t.w / 2 * 0.85},${t.h} Q0,${t.h * 1.08} ${-t.w / 2 * 0.85},${t.h} Z`), box: [-t.w / 2, 0, t.w / 2, t.h] }, 1, '#fbf7f0')
    add(by.tapa, ellipse(0, 0, R * 0.95, R * 0.14), 2, '#fbf7f0')
    add(by.sombrero, { ...path(`M${-R},0 Q${-R},${-c.h * 1.3} 0,${-c.h * 1.3} Q${R},${-c.h * 1.3} ${R},0 Q0,${c.h * 0.25} ${-R},0 Z`), box: [-R, -c.h * 1.3, R, c.h * 0.2] }, 3, '#f7c9cf')
  } else if (kind === 'fresa') {
    const f = dims(by.fruta)
    const s = dims(by.hojas)
    const W = f.w / 2
    add(by.fruta, { ...path(`M${-W},0 Q${-W},${f.h * 0.55} 0,${f.h} Q${W},${f.h * 0.55} ${W},0 Q0,${-f.h * 0.12} ${-W},0 Z`), box: [-W, -f.h * 0.1, W, f.h] }, 1, '#f7c9cf')
    add(by.hojas, poly(starPoints(0, -f.h * 0.02, s.w / 2, 5, 0.4).map(([x, y]) => [x, (y + f.h * 0.02) * 0.45 - f.h * 0.02])), 2, '#cfe8cf')
  } else if (kind === 'zanahoria') {
    const c = dims(by.raiz)
    const l = dims(by.hojas)
    add(by.raiz, poly([[-c.w / 2, 0], [c.w / 2, 0], [0, c.h]]), 2, '#fbd3a8')
    for (const s of [-1, 0, 1]) add(by.hojas, ellipse(s * l.w * 0.6, -l.h / 2 + 0.2, l.w / 2, l.h / 2, s * 22), 1, '#cfe8cf')
  } else if (kind === 'estrella') {
    const s = dims(by.estrella)
    add(by.estrella, poly(starPoints(0, 0, s.w / 2, Number(by.estrella.params.points) || 5)), 1)
  } else if (kind === 'cojin') {
    const r = dims(by.cara)
    add(by.cara, { kind: 'rect', x: -r.w / 2, y: -r.h / 2, w: r.w, h: r.h, rx: Math.min(r.w, r.h) * 0.12, rot: 0, ox: 0, oy: 0, box: [-r.w / 2, -r.h / 2, r.w / 2, r.h / 2] }, 1)
  }
  return finish(items)
}
