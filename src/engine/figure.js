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
    case 'triangulo': return { w: p.base, h: p.height }
    case 'capsula': return { w: p.diameter, h: p.length }
    case 'flor': return { w: p.diameter, h: p.diameter }
    case 'nube': return { w: p.width, h: p.width * 0.55 }
    case 'luna': return { w: p.size * 0.66, h: p.size }
    case 'ala-mariposa': return { w: p.width, h: p.height }
    case 'manzana-cuerpo': return { w: p.diameter, h: p.diameter * 0.95 }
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
  const shell = by.caparazon ? dims(by.caparazon) : null
  const cy = body ? -H - hy * 0.8 : shell ? -shell.h * 0.55 - hy * 0.3 : -hy
  const hx0 = shell ? -shell.w / 2 - hx * 0.55 : 0
  if (shell) {
    const R = shell.w / 2
    const D = shell.h * 1.6
    if (by.base) add(by.base, ellipse(0, -shell.h * 0.12, R * 0.98, shell.h * 0.18), 2)
    add(by.caparazon, { ...path(`M${-R},${-shell.h * 0.12} Q${-R},${-D} 0,${-D} Q${R},${-D} ${R},${-shell.h * 0.12} Z`), box: [-R, -D, R, 0] }, 3)
    if (by.piernas) for (const x of [-0.65, -0.3, 0.3, 0.65]) add(by.piernas, capsule(x * R, -shell.h * 0.25, dims(by.piernas).w, dims(by.piernas).h * 0.8, 0), x > 0 ? 1 : 4)
    if (by.cola) { const t = dims(by.cola); add(by.cola, poly([[R * 0.95, -shell.h * 0.35], [R + t.h, -shell.h * 0.2], [R * 0.95, -shell.h * 0.05]]), 1) }
  }
  if (body) {
    const B = body.w / 2
    const T = body.top / 2
    add(by.cuerpo, { ...path(`M${-T},${-H} L${T},${-H} Q${B * 1.08},${-H * 0.45} ${B},${-H * 0.15} Q${B},0 0,0 Q${-B},0 ${-B},${-H * 0.15} Q${-B * 1.08},${-H * 0.45} ${-T},${-H} Z`), box: [-B * 1.1, -H, B * 1.1, 0] }, 2)
  }
  // Tentáculos (pulpo): van detrás, saliendo de la base de la cabeza
  if (by.tentaculos) {
    const t = dims(by.tentaculos)
    for (let i = 0; i < 8; i++) {
      const k = (i - 3.5) / 3.5
      add(by.tentaculos, capsule(k * hx * 0.8, cy + hy * 0.6, t.w, t.h * 0.85, -k * 25), i % 2 ? 1 : 3)
    }
  }
  add(by.cabeza, ellipse(hx0, cy, hx, hy), 5)
  const onHead = (deg, k = 1) => {
    const a = (deg * Math.PI) / 180
    return [hx0 + Math.sin(a) * hx * k, cy - Math.cos(a) * hy * k]
  }
  // Melena, cuerno, púas, antenas, gorrito: arriba de la cabeza
  if (by.melena) {
    const m = dims(by.melena)
    if (by.melena.shape === 'cupula') add(by.melena, { ...path(`M${hx0 - hx},${cy} Q${hx0 - hx},${cy - hy * 1.08} ${hx0},${cy - hy * 1.08} Q${hx0 + hx},${cy - hy * 1.08} ${hx0 + hx},${cy} Q${hx0},${cy - hy * 0.55} ${hx0 - hx},${cy} Z`), box: [hx0 - hx, cy - hy * 1.08, hx0 + hx, cy] }, 6)
    else [20, 50, 80].forEach((deg, k) => { const [x, y] = onHead(deg, 1.02); add(by.melena, ellipse(x, y, m.w / 2, m.h / 2, deg + 10), 4 - k * 0.1) })
  }
  if (by.puas) {
    const q = dims(by.puas)
    const n = by.puas.count || 5
    for (let i = 0; i < n; i++) {
      const deg = -10 + i * (80 / Math.max(1, n - 1))
      const [x, y] = onHead(deg, 0.96)
      const a = (deg * Math.PI) / 180
      add(by.puas, poly([[x - Math.cos(a) * q.w / 2, y - Math.sin(a) * q.w / 2], [x + Math.sin(a) * q.h * 1.3, y - Math.cos(a) * q.h * 1.3], [x + Math.cos(a) * q.w / 2, y + Math.sin(a) * q.w / 2]]), 4)
    }
  }
  if (by.antenas) {
    const t = dims(by.antenas)
    for (const s of [-1, 1]) {
      const [x, y] = onHead(s * 22, 0.9)
      add(by.antenas, capsule(x, y, t.w, t.h, 180 + s * 20), 4)
      const a = ((180 + s * 20) * Math.PI) / 180
      add(by.antenas, ellipse(x - Math.sin(a) * t.h, y + Math.cos(a) * t.h, t.w * 1.1, t.w * 1.1), 4)
    }
  }
  if (by.cuerno) {
    const c = dims(by.cuerno)
    const [x, y] = onHead(0, 0.95)
    add(by.cuerno, poly([[x - c.w / 2, y + c.w * 0.3], [x, y - c.h * 1.1], [x + c.w / 2, y + c.w * 0.3]]), 7)
  }
  if (by.ojos) {
    const o = dims(by.ojos)
    for (const s of [-1, 1]) {
      const [x, y] = onHead(s * 35, 0.92)
      add(by.ojos, ellipse(x, y, o.w / 2, o.w / 2), 6)
    }
  }

  // Orejas
  if (by.orejas) {
    const e = dims(by.orejas)
    for (const s of [-1, 1]) {
      if ((by.orejas.shape === 'cupula' || by.orejas.shape === 'circulo') && e.w > hx * 1.1) {
        add(by.orejas, ellipse(hx0 + s * (hx + e.w * 0.25), cy - hy * 0.05, e.w / 2, e.w * 0.55), 4)
      } else if (by.orejas.shape === 'cupula' || by.orejas.shape === 'circulo') {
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
      } else if (by.orejas.shape === 'triangulo') {
        const [x, y] = onHead(s * 40, 0.88)
        const a = (s * 40 * Math.PI) / 180
        const tip = [x + Math.sin(a + s * 0.5) * e.h * 1.1, y - Math.cos(a + s * 0.5) * e.h * 1.1 + e.h * 0.3]
        add(by.orejas, poly([[x - Math.cos(a) * e.w / 2, y - Math.sin(a) * e.w / 2], tip, [x + Math.cos(a) * e.w / 2, y + Math.sin(a) * e.w / 2]]), 4)
      } else if (by.orejas.shape === 'hoja') {
        add(by.orejas, ellipse(hx0 + s * hx * 0.92, cy + e.h * 0.18, e.w / 2, e.h / 2, s * -18), 6)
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
        add(by.alas, ellipse(hx0 + s * hx * 0.98, cy + hy * 0.15, a.w / 2, a.h / 2, s * 22), 4)
      } else {
        add(by.alas, ellipse(s * hx * 0.95, cy + hy * 0.2, a.w * 0.28, a.w / 2, s * 15), 6)
      }
    }
  }
  // Piernas o patas
  if (by.piernas && !shell) {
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
    if (shell) { /* la colita va con el caparazón */ } else if (by.cola.shape === 'esfera') add(by.cola, ellipse(bx * 0.95, by0, t.w / 2, t.w / 2), 1)
    else if (by.cola.shape === 'gota') add(by.cola, ellipse(bx * 0.95 + t.w * 0.3, by0 - t.h * 0.3, t.w / 2, t.h / 2, 35), 1)
    else if (by.cola.shape === 'hoja') for (const k of [-1, 1]) add(by.cola, ellipse(hx0 + hx * 0.92 + t.h * 0.4, cy - hy * 0.15 + k * t.h * 0.3, t.w / 2, t.h / 2, 90 + k * 40), 1)
    else if (by.cola.shape === 'cono') add(by.cola, poly([[bx * 0.85, by0 - t.w / 2], [bx * 0.85 + t.h * 0.8, by0 - t.h * 0.7], [bx * 0.85, by0 + t.w / 2]]), 1)
    else add(by.cola, capsule(bx * 0.85, by0, t.w, t.h, -130), 1)
  }
  // Cara
  const muzzle = by.hocico ? dims(by.hocico) : null
  const fig = by.hocico?.fig
  let ey = muzzle ? cy + hy * 0.02 : (body ? cy + hy * 0.05 : cy - hy * 0.3)
  let ex = hx * (muzzle ? 0.36 : 0.32)
  const er = Math.max(0.18, hx * 0.07)
  if (by.antifaz) {
    const o = dims(by.antifaz)
    ey = cy - hy * 0.15
    ex = o.w * 0.55
    for (const s of [-1, 1]) add(by.antifaz, ellipse(hx0 + s * ex, ey, o.w / 2, o.w / 2), 7, by.antifaz.tint || '#ffffff')
  }
  if (by.barriga) {
    const b = dims(by.barriga)
    if (body && !by.antifaz) add(by.barriga, ellipse(0, -H * 0.45, Math.min(b.w / 2, body.w * 0.32), Math.min(b.h / 2, H * 0.4)), 4, by.barriga.tint || '#ffffff')
    else if (hx > hy * 1.1) add(by.barriga, ellipse(hx0, cy + hy * 0.6, Math.min(b.h / 2, hx * 0.72), Math.min(b.w / 2, hy * 0.26)), 6, by.barriga.tint || '#ffffff')
    else add(by.barriga, ellipse(hx0, cy + hy - b.h / 2 - hy * 0.08, b.w / 2, b.h / 2), 6, by.barriga.tint || '#ffffff')
  }
  if (by.mejillas) {
    const m = dims(by.mejillas)
    for (const s of [-1, 1]) add(by.mejillas, ellipse(hx0 + s * hx * 0.58, ey + hy * 0.28, m.w / 2, m.w * 0.4), 8, by.mejillas.tint || '#f7c9cf')
  }
  const my = cy + hy * 0.35
  if (by.hocico) {
    if (fig === 'trompa') add(by.hocico, capsule(hx0, cy + hy * 0.05, muzzle.w, muzzle.h, 0), 8)
    else if (fig === 'punta' || fig === 'pico') add(by.hocico, poly([[hx0 - muzzle.w / 2, my - muzzle.h * 0.3], [hx0 + muzzle.w / 2, my - muzzle.h * 0.3], [hx0, my + muzzle.h * 0.9]]), 8, by.hocico.tint || (fig === 'pico' ? '#f7b267' : '#fffdf8'))
    else if (fig === 'cerdo') add(by.hocico, ellipse(hx0, my, muzzle.w / 2, muzzle.w * 0.36), 8, by.hocico.tint || '#f7c9cf')
    else add(by.hocico, ellipse(hx0, my, muzzle.w / 2, (muzzle.w / 2) * 0.75), 7, by.hocico.tint || '#fffdf8')
  }
  if (!by.ojos) for (const s of [-1, 1]) extras.push({ kind: 'eye', cx: r1(hx0 + s * ex), cy: r1(ey), r: r1(er) })
  else for (const s of [-1, 1]) { const o = dims(by.ojos); const [x, y] = onHead(s * 35, 0.92); extras.push({ kind: 'eye', cx: r1(x), cy: r1(y), r: r1(Math.max(er, o.w * 0.22)) }) }
  if (fig === 'cerdo') for (const s of [-1, 1]) extras.push({ kind: 'nose', cx: r1(hx0 + s * muzzle.w * 0.14), cy: r1(my), r: r1(er * 0.6) })
  else if (fig === 'punta') extras.push({ kind: 'nose', cx: r1(hx0), cy: r1(my + muzzle.h * 0.75), r: r1(er) })
  else if (by.hocico && fig !== 'trompa' && fig !== 'pico') extras.push({ kind: 'nose', cx: r1(hx0), cy: r1(cy + hy * 0.25), r: r1(er * 1.2) })
  if (by.pico) {
    const p = dims(by.pico)
    const py = ey + er * 1.5
    add(by.pico, poly([[hx0 - p.w / 2, py], [hx0 + p.w / 2, py], [hx0, py + p.h * 1.1]]), 9, by.pico.tint || '#f7b267')
  }
  if (by.gorrito) {
    const g = dims(by.gorrito)
    const W = Math.max(g.w / 2, hx * 0.75)
    const y = cy - hy * 0.55
    add(by.gorrito, poly([[hx0 - W, y], [hx0 + W * 0.3, y - g.h * 1.4], [hx0 + W, y]]), 9, by.gorrito.tint)
    add(by.gorrito, ellipse(hx0 + W * 0.3, y - g.h * 1.4, W * 0.22, W * 0.22), 9, '#ffffff')
  }
  if (by.bufanda) {
    const b = dims(by.bufanda)
    const nW = body ? body.top / 2 + b.h * 0.4 : hx * 0.75
    const y = body ? -H : cy + hy * 0.75
    add(by.bufanda, capsule(hx0 + nW * 1.05, y - b.h * 0.5, b.h, nW * 2.1, 90), 9, by.bufanda.tint)
    add(by.bufanda, capsule(hx0 + nW * 0.5, y, b.h, Math.min(b.w * 0.2, H || hy), -8), 9, by.bufanda.tint)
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
  } else if (kind === 'mariposa') {
    const a = dims(by.alas)
    const b = dims(by.alitas)
    const c = dims(by.cuerpo)
    for (const s of [-1, 1]) {
      add(by.alas, ellipse(s * a.w * 0.55, -a.h * 0.35, a.w * 0.55, a.h * 0.5, s * 20), 1, '#f7c9cf')
      add(by.alitas, ellipse(s * b.w * 0.6, b.w * 0.45, b.w / 2, b.w / 2), 1, '#e9d5f5')
    }
    add(by.cuerpo, ellipse(0, 0, c.w / 2, c.h / 2), 2, '#d9c2b0')
  } else if (kind === 'huella') {
    const a = dims(by.almohadilla)
    const d = dims(by.dedos)
    add(by.almohadilla, ellipse(0, a.w * 0.15, a.h / 2, a.w / 2), 1)
    const R = a.w * 0.5 + d.w * 0.9
    ;[-62, -22, 22, 62].forEach((deg) => {
      const t = (deg * Math.PI) / 180
      add(by.dedos, ellipse(R * Math.sin(t), a.w * 0.15 - R * Math.cos(t) * 0.95, d.w / 2, d.w * 0.58, deg * 0.4), 1)
    })
  } else if (kind === 'manzana') {
    const f = dims(by.fruta)
    const W = f.w / 2
    const H = f.h
    add(by.tallo, capsule(0, -H - dims(by.tallo).h * 0.8, dims(by.tallo).w, dims(by.tallo).h * 1.2, 8), 1, '#d9c2b0')
    add(by.fruta, { ...path(`M0,${-H * 0.88} C${W * 0.5},${-H * 1.08} ${W * 1.1},${-H * 0.85} ${W},${-H * 0.45} C${W * 0.95},${-H * 0.08} ${W * 0.35},${H * 0.05} 0,${-H * 0.05} C${-W * 0.35},${H * 0.05} ${-W * 0.95},${-H * 0.08} ${-W},${-H * 0.45} C${-W * 1.1},${-H * 0.85} ${-W * 0.5},${-H * 1.08} 0,${-H * 0.88} Z`), box: [-W, -H, W, 0] }, 2, '#f7c9cf')
    const l = dims(by.hoja)
    add(by.hoja, ellipse(l.h * 0.55, -H - l.w * 0.2, l.h / 2, l.w / 2, -25), 3, '#cfe8cf')
  } else if (kind === 'calabaza') {
    const f = dims(by.fruta)
    const W = f.w / 2
    for (const [x, rx, z] of [[-W * 0.45, W * 0.55, 1], [W * 0.45, W * 0.55, 1], [0, W * 0.5, 2]]) add(by.fruta, ellipse(x, -f.h / 2, rx, f.h / 2), z, '#fbd3a8')
    const t = dims(by.tallo)
    add(by.tallo, capsule(0, -f.h - t.h * 0.7, t.w, t.h, 0), 3, '#d9c2b0')
    const l = dims(by.hoja)
    add(by.hoja, ellipse(t.w + l.h * 0.4, -f.h - l.w * 0.1, l.h / 2, l.w / 2, -20), 3, '#cfe8cf')
  } else if (kind === 'aguacate') {
    const c = dims(by.cuerpo)
    const W = c.w / 2
    add(by.cuerpo, { ...path(`M0,${-c.h} C${W * 0.6},${-c.h} ${W * 0.55},${-c.h * 0.6} ${W},${-c.h * 0.35} C${W * 1.25},${-c.h * 0.05} ${W * 0.6},0 0,0 C${-W * 0.6},0 ${-W * 1.25},${-c.h * 0.05} ${-W},${-c.h * 0.35} C${-W * 0.55},${-c.h * 0.6} ${-W * 0.6},${-c.h} 0,${-c.h} Z`), box: [-W * 1.1, -c.h, W * 1.1, 0] }, 1, '#dcefc4')
    const h = dims(by.hueso)
    add(by.hueso, ellipse(0, -c.h * 0.33, h.w / 2, h.w / 2), 2, '#d9c2b0')
  } else if (kind === 'helado') {
    const c = dims(by.cono)
    const b = dims(by.bola)
    add(by.cono, poly([[-c.w / 2, 0], [c.w / 2, 0], [0, c.h]]), 1, '#fbe3b8')
    add(by.bola, ellipse(0, -b.w * 0.38, b.w / 2, b.w / 2), 2, '#f7c9cf')
    const ch = dims(by.chorreado)
    add(by.chorreado, { ...path(`M${-ch.w / 2},${-0.1} ${Array.from({ length: 8 }, (_, i) => { const x = -ch.w / 2 + (ch.w * (i + 0.5)) / 8; return `Q${r1(x)},${r1((i % 2 ? 0.5 : 0.9) * ch.w * 0.25)} ${r1(x + ch.w / 16)},0` }).join(' ')} L${ch.w / 2},-0.3 Q0,${-ch.w * 0.12} ${-ch.w / 2},-0.3 Z`), box: [-ch.w / 2, -ch.w * 0.12, ch.w / 2, ch.w * 0.23] }, 3, '#f7c9cf')
    const k = dims(by.cereza)
    add(by.cereza, ellipse(0, -b.w * 0.85 - k.w * 0.3, k.w / 2, k.w / 2), 4, '#f4a6a6')
  } else if (kind === 'cupcake') {
    const c = dims(by.capacillo)
    const cr = dims(by.crema)
    add(by.capacillo, poly([[-c.w / 2, -c.h], [c.w / 2, -c.h], [c.w * 0.4, 0], [-c.w * 0.4, 0]]), 1, '#cfe3f7')
    add(by.crema, { ...path(`M${-cr.w / 2},${-c.h} Q${-cr.w / 2},${-c.h - cr.h * 1.6} 0,${-c.h - cr.h * 1.7} Q${cr.w / 2},${-c.h - cr.h * 1.6} ${cr.w / 2},${-c.h} Z`), box: [-cr.w / 2, -c.h - cr.h * 1.7, cr.w / 2, -c.h] }, 2, '#fbf7f0')
    const k = dims(by.cereza)
    add(by.cereza, ellipse(0, -c.h - cr.h * 1.7 - k.w * 0.35, k.w / 2, k.w / 2), 3, '#f4a6a6')
  } else if (kind === 'cactus') {
    const m = dims(by.maceta)
    const t = dims(by.tronco)
    const b = dims(by.brazos)
    add(by.maceta, poly([[-m.w / 2, -m.h], [m.w / 2, -m.h], [m.w * 0.4, 0], [-m.w * 0.4, 0]]), 3, '#f3c9a8')
    add(by.tierra, ellipse(0, -m.h, m.w * 0.48, m.w * 0.1), 2, '#d9c2b0')
    add(by.tronco, capsule(0, -m.h - t.h * 0.95, t.w, t.h, 0), 1, '#cfe8cf')
    add(by.brazos, capsule(-t.w / 2 - b.w * 0.3, -m.h - t.h * 0.45 - b.h, b.w, b.h, 0), 1, '#cfe8cf')
    add(by.brazos, capsule(t.w / 2 + b.w * 0.3, -m.h - t.h * 0.6 - b.h, b.w, b.h, 0), 1, '#cfe8cf')
    const f = dims(by.flor)
    add(by.flor, poly(starPoints(0, -m.h - t.h * 0.95, f.w / 2, 5, 0.55)), 4, '#f7c9cf')
  } else if (kind === 'nube') {
    const n = dims(by.nube)
    const W = n.w / 2
    add(by.nube, { ...path(`M${-W},0 L${W},0 Q${W * 1.15},${-n.h * 0.45} ${W * 0.6},${-n.h * 0.55} Q${W * 0.45},${-n.h * 1.05} 0,${-n.h * 0.8} Q${-W * 0.5},${-n.h * 1.1} ${-W * 0.6},${-n.h * 0.55} Q${-W * 1.15},${-n.h * 0.45} ${-W},0 Z`), box: [-W * 1.1, -n.h, W * 1.1, 0] }, 1)
  } else if (kind === 'luna') {
    const n = dims(by.luna)
    const R = n.h / 2
    add(by.luna, { ...path(`M${R * 0.35},${-R * 0.94} A${R},${R} 0 1 0 ${R * 0.35},${R * 0.94} A${R * 0.94},${R * 0.94} 0 1 1 ${R * 0.35},${-R * 0.94} Z`), box: [-R, -R, R * 0.4, R] }, 1, '#fbf0c0')
  } else if (kind === 'cojin') {
    const r = dims(by.cara)
    add(by.cara, { kind: 'rect', x: -r.w / 2, y: -r.h / 2, w: r.w, h: r.h, rx: Math.min(r.w, r.h) * 0.12, rot: 0, ox: 0, oy: 0, box: [-r.w / 2, -r.h / 2, r.w / 2, r.h / 2] }, 1)
  }
  return finish(items)
}
